// backend/src/controllers/taskController.js
const Task = require('../models/Task');

// GET /api/tasks
const getAllTasks = async (req, res) => {
  try {
    const { category, status, priority, search, starred, view } = req.query;
    const filter = {};
    if (category && category !== 'ALL') filter.category = category;
    if (status   && status   !== 'ALL') filter.status   = status;
    if (priority && priority !== 'ALL') filter.priority = priority;
    if (starred === 'true') filter.starred = true;
    if (search) filter.$or = [
      { title:       { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags:        { $in: [new RegExp(search, 'i')] } },
    ];

    // Today filter
    if (view === 'today') {
      const start = new Date(); start.setHours(0,0,0,0);
      const end   = new Date(); end.setHours(23,59,59,999);
      filter.$or = [
        { dueDate: { $gte: start, $lte: end } },
        { createdAt: { $gte: start, $lte: end } },
      ];
    }

    const tasks = await Task.find(filter).sort({ starred: -1, order: 1, createdAt: -1 });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/tasks/stats
const getStats = async (req, res) => {
  try {
    const [total, done, inProgress, high, starred] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: 'DONE' }),
      Task.countDocuments({ status: 'IN_PROGRESS' }),
      Task.countDocuments({ priority: 'HIGH' }),
      Task.countDocuments({ starred: true }),
    ]);

    // Streak: count consecutive days with at least 1 task completed
    const today = new Date(); today.setHours(0,0,0,0);
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const dayStart = new Date(today); dayStart.setDate(dayStart.getDate() - i);
      const dayEnd   = new Date(dayStart); dayEnd.setHours(23,59,59,999);
      const count = await Task.countDocuments({
        status: 'DONE',
        completedAt: { $gte: dayStart, $lte: dayEnd }
      });
      if (count > 0) streak++; else break;
    }

    // Weekly data for chart (last 7 days)
    const weekly = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0);
      const dEnd = new Date(d); dEnd.setHours(23,59,59,999);
      const cnt = await Task.countDocuments({ status:'DONE', completedAt:{ $gte:d, $lte:dEnd } });
      weekly.push({ date: d.toLocaleDateString('en-IN',{weekday:'short'}), count: cnt });
    }

    res.json({ success: true, data: { total, done, inProgress, highPriority: high, starred, pending: total-done-inProgress, streak, weekly } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const count = await Task.countDocuments();
    const task  = await Task.create({ ...req.body, order: count });
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: Object.values(err.errors).map(e=>e.message).join(', ') });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/tasks/:id/status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const update = { status };
    if (status === 'DONE') update.completedAt = new Date();
    else update.completedAt = null;
    const task = await Task.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/tasks/:id/star
const toggleStar = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    task.starred = !task.starred;
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/tasks/:id/time
const updateTime = async (req, res) => {
  try {
    const { seconds } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $inc: { timeTracked: seconds } },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/tasks/:id/subtasks
const addSubtask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    task.subtasks.push({ title: req.body.title });
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/tasks/:id/subtasks/:subId
const toggleSubtask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    const sub = task.subtasks.id(req.params.subId);
    if (!sub) return res.status(404).json({ success: false, message: 'Subtask not found' });
    sub.completed = !sub.completed;
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/tasks/:id/subtasks/:subId
const deleteSubtask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    task.subtasks.pull(req.params.subId);
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/tasks/completed (bulk clear)
const clearCompleted = async (req, res) => {
  try {
    const result = await Task.deleteMany({ status: 'DONE' });
    res.json({ success: true, deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllTasks, getStats, createTask, updateTask,
  updateStatus, toggleStar, updateTime,
  addSubtask, toggleSubtask, deleteSubtask,
  deleteTask, clearCompleted,
};
