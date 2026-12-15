const mongoose = require('mongoose');

const securityLogSchema = new mongoose.Schema({
  event_type: {
    type: String,
    required: true,
    enum: [
      'LOGIN_SUCCESS',
      'LOGIN_FAILURE',
      'USER_REGISTERED',
      'MALICIOUS_SCAN_DETECTED',
      'SUSPICIOUS_SCAN_DETECTED',
      'LEGITIMATE_SCAN',
      'SCAN_DELETED',
      'EXPORT_DOWNLOADED',
      'ACCESS_DENIED',
    ],
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  ip_address: {
    type: String,
    default: null,
  },
  user_agent: {
    type: String,
    default: null,
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model('SecurityLog', securityLogSchema);
