const express = require('express');
const router = express.Router();
const Meeting = require('../models/Meeting');
const Task = require('../models/Task');
const aiService = require('../services/aiService');

// GET /api/meetings
router.get('/', async (req, res) => {
  try {
    const meetings = await Meeting.find().sort({ date: -1 });
    res.json(meetings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/meetings/:id
router.get('/:id', async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });
    res.json(meeting);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/meetings — create and immediately summarize
router.post('/', async (req, res) => {
  try {
    const { title, transcript, participants, date } = req.body;

    const meeting = new Meeting({ title, transcript, participants, date });
    await meeting.save();

    // Trigger AI summarization
    if (transcript && transcript.length > 20) {
      const result = await aiService.summarizeMeeting(transcript, participants);
      meeting.summary = result.summary;
      meeting.decisions = result.decisions;
      meeting.extractedTasks = result.extractedTasks;
      meeting.status = 'summarized';
      await meeting.save();
    }

    res.status(201).json(meeting);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/meetings/:id/create-tasks — convert extracted tasks to real tasks
router.post('/:id/create-tasks', async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });

    const created = [];
    const HindsightEngine = require('../services/hindsightEngine');

    for (const et of meeting.extractedTasks) {
      // Get AI recommendations for this task
      const recommendations = await HindsightEngine.recommendAssignment({
        title: et.title,
        category: et.category || 'backend',
        size: 'medium'
      });

      // Best candidate (first recommendation)
      const bestMatch = recommendations[0];

      const task = new Task({
        title: et.title,
        category: et.category || 'backend',
        priority: et.priority || 'medium',
        size: 'medium',
        assignedTo: bestMatch ? bestMatch.memberId : null,
        notes: `Created & Auto-assigned from meeting: ${meeting.title}`,
        riskScore: bestMatch ? (100 - bestMatch.score) : 0, // Simplified risk for auto-assign
        riskReasons: bestMatch ? bestMatch.reasons : []
      });
      await task.save();
      created.push(task);
    }

    meeting.status = 'tasks-created';
    await meeting.save();

    res.json({ created, meeting });
  } catch (err) {
    console.error('Task creation from meeting failed:', err);
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/meetings/:id
router.delete('/:id', async (req, res) => {
  try {
    await Meeting.findByIdAndDelete(req.params.id);
    res.json({ message: 'Meeting deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
