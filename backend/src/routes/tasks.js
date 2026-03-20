const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const TeamMember = require('../models/TeamMember');
const HindsightEvent = require('../models/HindsightEvent');
const hindsightEngine = require('../services/hindsightEngine');

// GET /api/tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().populate('assignedTo', 'name email role metrics').sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tasks/:id
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignedTo');
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks — create task, log hindsight event, compute risk
router.post('/', async (req, res) => {
  try {
    const taskData = req.body;
    const { riskScore, riskReasons } = await hindsightEngine.predictRisk(
      taskData,
      taskData.assignedTo || null
    );
    taskData.riskScore = riskScore;
    taskData.riskReasons = riskReasons;

    if (taskData.assignedTo) {
      taskData.assignmentHistory = [{
        memberId: taskData.assignedTo,
        assignedAt: new Date(),
        reason: 'Initial assignment'
      }];
    }

    const task = new Task(taskData);
    await task.save();

    // Log assignment event
    if (task.assignedTo) {
      await HindsightEvent.create({
        type: 'assignment',
        taskId: task._id,
        memberId: task.assignedTo,
        metadata: {
          category: task.category,
          size: task.size,
          riskScore: task.riskScore
        }
      });

      // Update member workload
      await TeamMember.findByIdAndUpdate(task.assignedTo, {
        $inc: { currentWorkload: 1, 'metrics.totalAssigned': 1 }
      });
    }

    const populated = await Task.findById(task._id).populate('assignedTo', 'name email role metrics');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/tasks/:id — update task, handle completion + delay events
router.put('/:id', async (req, res) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Task not found' });

    const prevStatus = existing.status;
    const newStatus = req.body.status;

    // Set completedAt when moving to done
    if (newStatus === 'done' && prevStatus !== 'done') {
      req.body.completedAt = new Date();
      if (!req.body.actualHours) req.body.actualHours = existing.estimatedHours;
    }

    // Recompute risk if assignee changed
    if (req.body.assignedTo && req.body.assignedTo !== existing.assignedTo?.toString()) {
      const { riskScore, riskReasons } = await hindsightEngine.predictRisk(
        { ...existing.toObject(), ...req.body },
        req.body.assignedTo
      );
      req.body.riskScore = riskScore;
      req.body.riskReasons = riskReasons;

      // Log reassignment
      await HindsightEvent.create({
        type: 'reassignment',
        taskId: existing._id,
        memberId: req.body.assignedTo,
        before: { assignedTo: existing.assignedTo },
        after: { assignedTo: req.body.assignedTo },
        metadata: { reason: req.body.reassignReason || 'Manual reassignment' }
      });

      // Update workload counts
      if (existing.assignedTo) {
        await TeamMember.findByIdAndUpdate(existing.assignedTo, {
          $inc: { currentWorkload: -1 }
        });
      }
      await TeamMember.findByIdAndUpdate(req.body.assignedTo, {
        $inc: { currentWorkload: 1, 'metrics.totalAssigned': 1 }
      });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignedTo', 'name email role metrics');

    // Log outcome events
    if (newStatus && newStatus !== prevStatus) {
      if (newStatus === 'done') {
        await HindsightEvent.create({
          type: 'completion',
          taskId: task._id,
          memberId: task.assignedTo?._id,
          metadata: {
            category: task.category,
            size: task.size,
            actualHours: task.actualHours,
            estimatedHours: task.estimatedHours,
            delayHours: (task.actualHours || 0) - (task.estimatedHours || 0)
          }
        });
        if (task.assignedTo) {
          await TeamMember.findByIdAndUpdate(task.assignedTo._id, {
            $inc: { 'metrics.totalCompleted': 1, currentWorkload: -1 }
          });
        }
      } else if (newStatus === 'delayed') {
        await HindsightEvent.create({
          type: 'delay',
          taskId: task._id,
          memberId: task.assignedTo?._id,
          metadata: {
            category: task.category,
            size: task.size,
            riskScore: task.riskScore
          }
        });
        if (task.assignedTo) {
          await TeamMember.findByIdAndUpdate(task.assignedTo._id, {
            $inc: { 'metrics.totalDelayed': 1, currentWorkload: -1 }
          });
        }
      }

      // Recompute member metrics after any status change
      if (task.assignedTo) {
        await hindsightEngine.computeMemberMetrics(task.assignedTo._id || task.assignedTo);
        const memberObj = await TeamMember.findById(task.assignedTo._id || task.assignedTo);
        await hindsightEngine.logTaskOutcome(task, memberObj, prevStatus);
      }
    }

    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tasks/:id/recommend — assignment recommendations
router.get('/:id/recommend', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    const recommendations = await hindsightEngine.recommendAssignment(task);
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks/recommend — get recommendations for a new task (before saving)
router.post('/recommend', async (req, res) => {
  try {
    const recommendations = await hindsightEngine.recommendAssignment(req.body);
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
