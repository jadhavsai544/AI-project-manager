const express = require('express');
const router = express.Router();
const TeamMember = require('../models/TeamMember');
const hindsightEngine = require('../services/hindsightEngine');

// GET /api/team
router.get('/', async (req, res) => {
  try {
    const members = await TeamMember.find().sort({ 'metrics.reliabilityIndex': -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/team
router.post('/', async (req, res) => {
  try {
    const member = new TeamMember(req.body);
    await member.save();
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/team/:id/profile — full hindsight profile
router.get('/:id/profile', async (req, res) => {
  try {
    const member = await TeamMember.findById(req.params.id);
    if (!member) return res.status(404).json({ error: 'Member not found' });

    const Task = require('../models/Task');
    const recentTasks = await Task.find({ assignedTo: member._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title status category size estimatedHours actualHours completedAt dueDate');

    // Recompute metrics on demand
    const freshMetrics = await hindsightEngine.computeMemberMetrics(member._id);

    res.json({
      member: await TeamMember.findById(req.params.id),
      recentTasks,
      freshMetrics
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/team/:id
router.put('/:id', async (req, res) => {
  try {
    const member = await TeamMember.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!member) return res.status(404).json({ error: 'Member not found' });
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/team/:id
router.delete('/:id', async (req, res) => {
  try {
    await TeamMember.findByIdAndDelete(req.params.id);
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/team/recompute — trigger metrics recompute for all members
router.post('/recompute', async (req, res) => {
  try {
    await hindsightEngine.recomputeAllMetrics();
    const members = await TeamMember.find().sort({ 'metrics.reliabilityIndex': -1 });
    res.json({ message: 'Metrics recomputed', members });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
