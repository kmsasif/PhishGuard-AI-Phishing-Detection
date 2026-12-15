const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true,
  },
  submitted_url: {
    type: String,
    required: [true, 'Submitted URL is required'],
    trim: true,
  },
  domain: {
    type: String,
    required: true,
    index: true,
  },
  prediction: {
    type: String,
    enum: ['LEGITIMATE', 'SUSPICIOUS', 'PHISHING'],
    required: true,
    index: true,
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  risk_level: {
    type: String,
    enum: ['LOW', 'MODERATE', 'HIGH'],
    required: true,
  },
  extracted_features: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },
  explanations: [
    {
      feature: String,
      impact: String,
      value: mongoose.Schema.Types.Mixed,
    },
  ],
  recommendations: [
    {
      type: String,
    },
  ],
  created_at: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model('Scan', scanSchema);
