// backend/src/routes/taskRoutes.js
const express = require('express');
const router  = express.Router();
const {
  getAllTasks, getStats, createTask, updateTask,
  updateStatus, toggleStar, updateTime,
  addSubtask, toggleSubtask, deleteSubtask,
  deleteTask, clearCompleted,
} = require('../controllers/taskController');

router.get('/stats',              getStats);
router.delete('/completed',       clearCompleted);
router.route('/').get(getAllTasks).post(createTask);
router.route('/:id').put(updateTask).delete(deleteTask);
router.patch('/:id/status',       updateStatus);
router.patch('/:id/star',         toggleStar);
router.patch('/:id/time',         updateTime);
router.post('/:id/subtasks',      addSubtask);
router.patch('/:id/subtasks/:subId', toggleSubtask);
router.delete('/:id/subtasks/:subId', deleteSubtask);

module.exports = router;
