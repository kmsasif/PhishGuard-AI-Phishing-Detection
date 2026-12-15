const express = require('express');
const router = express.Router();
const { getUsers, getGlobalScans, getModelPerformance, syncModelMetrics } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// Admin users & global audit logs require ADMIN role
router.get('/users', protect, requireAdmin, getUsers);
router.get('/scans', protect, requireAdmin, getGlobalScans);
router.post('/model-metrics/sync', protect, requireAdmin, syncModelMetrics);

// Model metrics is accessible to all authenticated operators
router.get('/model-metrics', getModelPerformance);

module.exports = router;
