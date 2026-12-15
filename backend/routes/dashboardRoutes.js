const express = require('express');
const router = express.Router();
const { getDashboardStats, getRecentScans } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, getDashboardStats);
router.get('/recent-scans', protect, getRecentScans);

module.exports = router;
