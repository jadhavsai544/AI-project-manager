const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember', default: null },
  project: { type: String, default: 'Main Project' },
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'done', 'delayed'],
    default: 'todo'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  size: {
    type: String,
    enum: ['small', 'medium', 'large'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['backend', 'frontend', 'design', 'infrastructure', 'research', 'testing', 'devops'],
    default: 'backend'
  },
  estimatedHours: { type: Number, default: 8 },
  actualHours: { type: Number, default: null },
  dueDate: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  riskScore: { type: Number, default: 0 },
  riskReasons: [{ type: String }],
  tags: [{ type: String }],
  notes: { type: String, default: '' },
  // Track assignment history
  assignmentHistory: [{
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember' },
    assignedAt: { type: Date },
    reason: { type: String }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
