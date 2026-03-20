const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const Task = require('../models/Task');
const TeamMember = require('../models/TeamMember');

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Gather project context
    const tasks = await Task.find({ status: { $ne: 'done' } }).populate('assignedTo', 'name role');
    const members = await TeamMember.find({}, 'name role currentWorkload metrics');

    const context = {
      activeTasks: tasks.map(t => ({
        title: t.title,
        status: t.status,
        assignee: t.assignedTo ? t.assignedTo.name : 'Unassigned',
        dueDate: t.dueDate
      })),
      team: members.map(m => ({
        name: m.name,
        role: m.role,
        workload: m.currentWorkload,
        reliability: m.metrics ? Math.round(m.metrics.reliabilityIndex * 100) + '%' : 'N/A'
      }))
    };

    const reply = await aiService.chat(message, context);
    res.json({ reply });
  } catch (err) {
    console.error('Chat endpoint error:', err);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

module.exports = router;
