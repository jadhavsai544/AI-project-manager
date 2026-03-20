const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: { type: String, default: '' }, // initials-based color
  role: { type: String, default: 'Developer' },
  skills: [{ type: String }],

  // Gamification (Student MVP)
  points: { type: Number, default: 0 },
  badges: [{ type: String }],

  // Computed metrics (updated by Hindsight Engine)
  metrics: {
    successRate: { type: Number, default: 0 },       // 0-1
    delayScore: { type: Number, default: 0 },         // avg delay ratio
    reliabilityIndex: { type: Number, default: 0 },   // 0-1 weighted
    totalAssigned: { type: Number, default: 0 },
    totalCompleted: { type: Number, default: 0 },
    totalDelayed: { type: Number, default: 0 },
    avgCompletionTime: { type: Number, default: 0 },  // hours
  },

  // Per-category performance
  categoryStats: {
    type: Map,
    of: new mongoose.Schema({
      assigned: { type: Number, default: 0 },
      completed: { type: Number, default: 0 },
      delayed: { type: Number, default: 0 },
      successRate: { type: Number, default: 0 }
    }, { _id: false }),
    default: {}
  },

  // Hindsight-derived profile
  hindsightProfile: {
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    recommendedCategories: [{ type: String }],
    avoidCategories: [{ type: String }],
    lastUpdated: { type: Date, default: Date.now }
  },

  currentWorkload: { type: Number, default: 0 }, // active task count
  joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('TeamMember', teamMemberSchema);
