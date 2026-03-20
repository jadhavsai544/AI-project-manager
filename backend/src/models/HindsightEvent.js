const mongoose = require('mongoose');

const hindsightEventSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['assignment', 'completion', 'delay', 'reassignment', 'risk-flagged', 'insight-generated'],
    required: true
  },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember', default: null },

  // Captures state before and after
  before: { type: mongoose.Schema.Types.Mixed, default: {} },
  after: { type: mongoose.Schema.Types.Mixed, default: {} },

  // Rich contextual metadata
  metadata: {
    category: { type: String },
    size: { type: String },
    delayHours: { type: Number },
    riskScore: { type: Number },
    insight: { type: String },
    reason: { type: String },
    patternType: { type: String }
  },

  timestamp: { type: Date, default: Date.now }
}, { timestamps: false });

// Index for fast querying by member, task, and time
hindsightEventSchema.index({ memberId: 1, timestamp: -1 });
hindsightEventSchema.index({ taskId: 1 });
hindsightEventSchema.index({ type: 1, timestamp: -1 });

module.exports = mongoose.model('HindsightEvent', hindsightEventSchema);
