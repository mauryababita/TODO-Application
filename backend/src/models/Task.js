// backend/src/models/Task.js
const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema({
  title:     { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: {
    type: String, required: [true, 'Title required'],
    trim: true, maxlength: [200, 'Max 200 chars'],
  },
  description: { type: String, trim: true, default: '' },
  emoji:       { type: String, default: '📌' },
  priority:    { type: String, enum: ['HIGH','MEDIUM','LOW'], default: 'MEDIUM' },
  category:    { type: String, enum: ['WORK','PERSONAL','URGENT','STUDY','HEALTH','FINANCE'], default: 'WORK' },
  status:      { type: String, enum: ['TODO','IN_PROGRESS','DONE'], default: 'TODO' },
  dueDate:     { type: Date, default: null },
  tags:        { type: [String], default: [] },
  starred:     { type: Boolean, default: false },
  subtasks:    [subtaskSchema],
  timeTracked: { type: Number, default: 0 }, // seconds
  timeSlotStart: { type: String, default: null }, // e.g. "09:00"
  timeSlotEnd:   { type: String, default: null }, // e.g. "10:30"
  completedAt: { type: Date, default: null },
  order:       { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
