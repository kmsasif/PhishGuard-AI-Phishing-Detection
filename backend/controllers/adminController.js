const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Scan = require('../models/Scan');
const ModelMetric = require('../models/ModelMetric');
const SecurityLog = require('../models/SecurityLog');
const { getDBStatus } = require('../config/db');
const { getModelMetrics: fetchMLMetrics } = require('../services/mlClient');
const { memoryScans } = require('./scanController');

/**
 * Persist a metrics payload to MongoDB ModelMetric collection when DB is connected.
 */
const persistMetricsToDB = async (metricsData) => {
  if (!getDBStatus() || !metricsData || !metricsData.model_name) return null;
  try {
    const existing = await ModelMetric.findOne({
      model_name: metricsData.model_name,
      model_version: metricsData.model_version || '1.0.0',
      dataset_size: metricsData.dataset_size,
    });
    if (existing) {
      return existing;
    }
    const saved = await ModelMetric.create({
      model_name: metricsData.model_name,
      model_version: metricsData.model_version || '1.0.0',
      dataset_name: metricsData.dataset_name || 'Unknown Dataset',
      dataset_size: metricsData.dataset_size || 0,
      train_size: metricsData.train_size || 0,
      test_size: metricsData.test_size || 0,
      accuracy: metricsData.accuracy ?? 0,
      precision: metricsData.precision ?? 0,
      recall: metricsData.recall ?? 0,
      f1_score: metricsData.f1_score ?? 0,
      roc_auc: metricsData.roc_auc ?? 0,
      confusion_matrix: metricsData.confusion_matrix || [[0, 0], [0, 0]],
      feature_importance: metricsData.feature_importance || {},
    });
    return saved;
  } catch (err) {
    console.warn('[ModelMetric Sync Warning]', err.message);
    return null;
  }
};

// @route   GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    let users = [];
    if (getDBStatus()) {
      users = await User.find().select('-password_hash').sort({ created_at: -1 });
    }
    if (users.length === 0) {
      users = [
        {
          _id: '662fd901a1e0b201f4c71001',
          name: 'Chief Security Officer',
          email: 'admin@phishguard.ai',
          role: 'ADMIN',
          created_at: new Date(Date.now() - 86400000 * 5),
        },
        {
          _id: '662fd901a1e0b201f4c71002',
          name: 'Threat Analyst',
          email: 'analyst@phishguard.ai',
          role: 'USER',
          created_at: new Date(Date.now() - 86400000 * 2),
        },
      ];
    }
    return res.json({ total: users.length, users });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve user directory.' });
  }
};

// @route   GET /api/admin/scans
const getGlobalScans = async (req, res) => {
  try {
    let scans = [];
    let total = 0;
    let phishing = 0;
    let suspicious = 0;
    let legitimate = 0;

    if (getDBStatus()) {
      total = await Scan.countDocuments();
      phishing = await Scan.countDocuments({ prediction: 'PHISHING' });
      suspicious = await Scan.countDocuments({ prediction: 'SUSPICIOUS' });
      legitimate = await Scan.countDocuments({ prediction: 'LEGITIMATE' });
      scans = await Scan.find().sort({ created_at: -1 }).limit(50);
    } else {
      total = memoryScans.length;
      phishing = memoryScans.filter(s => s.prediction === 'PHISHING').length;
      suspicious = memoryScans.filter(s => s.prediction === 'SUSPICIOUS').length;
      legitimate = memoryScans.filter(s => s.prediction === 'LEGITIMATE').length;
      scans = memoryScans.slice(0, 50);
    }

    return res.json({
      total,
      phishing,
      suspicious,
      legitimate,
      scans,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch global scan logs.' });
  }
};

// @route   GET /api/admin/model-metrics
const getModelPerformance = async (req, res) => {
  try {
    // 1. Try FastAPI ML microservice
    const liveMetrics = await fetchMLMetrics();
    if (liveMetrics && !liveMetrics.error) {
      await persistMetricsToDB(liveMetrics);
      return res.json({ model_trained: true, source: 'ml-service', ...liveMetrics });
    }

    // 2. Try MongoDB ModelMetric collection
    if (getDBStatus()) {
      const dbMetric = await ModelMetric.findOne().sort({ created_at: -1 }).lean();
      if (dbMetric) {
        return res.json({ model_trained: true, source: 'mongodb', ...dbMetric });
      }
    }

    // 3. Try local serialized metrics file from ml-service/models/model_metrics.json
    const localMetricsPath = path.join(__dirname, '../../ml-service/models/model_metrics.json');
    if (fs.existsSync(localMetricsPath)) {
      const raw = fs.readFileSync(localMetricsPath, 'utf-8');
      const parsed = JSON.parse(raw);
      return res.json({ model_trained: true, source: 'local-artifact', ...parsed });
    }

    // 4. Honest fallback when model has not been trained yet
    return res.json({
      model_trained: false,
      message: 'ML model has not been trained yet or the ML service is offline. Run ml-service/src/train.py to generate evaluation metrics.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve model metrics.' });
  }
};

// @route   POST /api/admin/model-metrics/sync
const syncModelMetrics = async (req, res) => {
  try {
    const liveMetrics = await fetchMLMetrics();
    if (!liveMetrics || liveMetrics.error) {
      return res.status(503).json({
        success: false,
        message: 'ML service is unavailable or model is not trained.',
      });
    }

    if (!getDBStatus()) {
      return res.status(503).json({
        success: false,
        message: 'MongoDB is not connected; cannot persist model metrics.',
      });
    }

    const saved = await persistMetricsToDB(liveMetrics);
    await SecurityLog.create({
      event_type: 'MODEL_METRICS_SYNCED',
      user_id: req.user?.id || null,
      event_details: { model_name: liveMetrics.model_name, model_version: liveMetrics.model_version },
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Model metrics persisted to MongoDB.',
      metric: saved,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to sync model metrics.' });
  }
};

module.exports = { getUsers, getGlobalScans, getModelPerformance, syncModelMetrics };
