const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, default: Date.now },
  participants: [{ type: String }],
  transcript: { type: String, default: '' },

  // AI-generated
  summary: { type: String, default: '' },
  decisions: [{ type: String }],
  extractedTasks: [{
    title: { type: String },
    assignee: { type: String },
    dueDate: { type: String },
    priority: { type: String },
    category: { type: String }
  }],

  status: {
    type: String,
    enum: ['pending', 'summarized', 'tasks-created'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Meeting', meetingSchema);
