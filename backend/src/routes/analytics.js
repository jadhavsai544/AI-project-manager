const express = require('express');
const router = express.Router();
const hindsightEngine = require('../services/hindsightEngine');
const HindsightEvent = require('../models/HindsightEvent');
const Task = require('../models/Task');
const TeamMember = require('../models/TeamMember');

// GET /api/analytics/insights — generated insights from Hindsight Engine
router.get('/insights', async (req, res) => {
  try {
    const insights = await hindsightEngine.generateInsights();
    res.json(insights);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/risks — all tasks with risk scores
router.get('/risks', async (req, res) => {
  try {
    const tasks = await Task.find({
      status: { $in: ['todo', 'in-progress'] },
      riskScore: { $gt: 0 }
    }).populate('assignedTo', 'name metrics').sort({ riskScore: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/trends — timeline of events for visualization
router.get('/trends', async (req, res) => {
  try {
    const events = await HindsightEvent.find()
      .populate('memberId', 'name')
      .populate('taskId', 'title category size')
      .sort({ timestamp: -1 })
      .limit(50);

    // Group events by day
    const byDay = {};
    for (const e of events) {
      const day = e.timestamp.toISOString().split('T')[0];
      if (!byDay[day]) byDay[day] = { completions: 0, delays: 0, assignments: 0 };
      if (e.type === 'completion') byDay[day].completions++;
      else if (e.type === 'delay') byDay[day].delays++;
      else if (e.type === 'assignment') byDay[day].assignments++;
    }

    res.json({ events, byDay });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/before-after — the learning delta demonstration
router.get('/before-after', async (req, res) => {
  try {
    const data = await hindsightEngine.generateBeforeAfter();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/dashboard — summary stats for main dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [tasks, members, events] = await Promise.all([
      Task.find(),
      TeamMember.find(),
      HindsightEvent.find().sort({ timestamp: -1 }).limit(10)
    ]);

    const totalTasks = tasks.length;
    const doneTasks = tasks.filter(t => t.status === 'done').length;
    const delayedTasks = tasks.filter(t => t.status === 'delayed').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const highRiskTasks = tasks.filter(t => t.riskScore >= 60).length;

    const avgReliability = members.length > 0
      ? members.reduce((sum, m) => sum + m.metrics.reliabilityIndex, 0) / members.length
      : 0;

    const projectHealth = Math.round(
      ((doneTasks / Math.max(totalTasks, 1)) * 50) +
      (avgReliability * 30) +
      (Math.max(0, 1 - (delayedTasks / Math.max(totalTasks, 1))) * 20)
    );

    res.json({
      summary: {
        totalTasks,
        doneTasks,
        delayedTasks,
        inProgressTasks,
        todoTasks: tasks.filter(t => t.status === 'todo').length,
        highRiskTasks,
        totalMembers: members.length,
        projectHealth,
        avgTeamReliability: parseFloat(avgReliability.toFixed(3))
      },
      recentEvents: events
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/patterns — raw patterns from Hindsight Engine
router.get('/patterns', async (req, res) => {
  try {
    const patterns = await hindsightEngine.detectPatterns();
    res.json(patterns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
