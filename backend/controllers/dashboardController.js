const Scan = require('../models/Scan');
const { getDBStatus } = require('../config/db');
const { memoryScans } = require('./scanController');

// @route   GET /api/dashboard/stats
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user ? (req.user._id || req.user.id) : null;

    if (getDBStatus()) {
      const match = userId ? { user_id: userId } : {};
      const total = await Scan.countDocuments(match);
      const legitimate = await Scan.countDocuments({ ...match, prediction: 'LEGITIMATE' });
      const suspicious = await Scan.countDocuments({ ...match, prediction: 'SUSPICIOUS' });
      const phishing = await Scan.countDocuments({ ...match, prediction: 'PHISHING' });

      return res.json({
        total_scans: total,
        legitimate_count: legitimate,
        suspicious_count: suspicious,
        phishing_count: phishing,
      });
    } else {
      const userScans = memoryScans.filter(s => !userId || String(s.user_id) === String(userId));
      const total = userScans.length;
      const legitimate = userScans.filter(s => s.prediction === 'LEGITIMATE').length;
      const suspicious = userScans.filter(s => s.prediction === 'SUSPICIOUS').length;
      const phishing = userScans.filter(s => s.prediction === 'PHISHING').length;

      return res.json({
        total_scans: total,
        legitimate_count: legitimate,
        suspicious_count: suspicious,
        phishing_count: phishing,
      });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to compute dashboard telemetry.' });
  }
};

// @route   GET /api/dashboard/recent-scans
const getRecentScans = async (req, res) => {
  try {
    const userId = req.user ? (req.user._id || req.user.id) : null;

    if (getDBStatus()) {
      const match = userId ? { user_id: userId } : {};
      const scans = await Scan.find(match).sort({ created_at: -1 }).limit(5);
      return res.json(scans);
    } else {
      const userScans = memoryScans.filter(s => !userId || String(s.user_id) === String(userId));
      return res.json(userScans.slice(0, 5));
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve recent scans.' });
  }
};

module.exports = { getDashboardStats, getRecentScans };
