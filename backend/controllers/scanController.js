const Scan = require('../models/Scan');
const SecurityLog = require('../models/SecurityLog');
const { predictUrl } = require('../services/mlClient');
const { getDBStatus } = require('../config/db');

// In-memory scans store for resilient fallback
const memoryScans = [];

// @route   POST /api/scan
const scanUrl = async (req, res) => {
  try {
    const targetUrl = req.sanitizedUrl;
    const hostname = req.targetHostname;
    const userId = req.user ? (req.user._id || req.user.id) : null;

    // Execute ML prediction
    const predictionResult = await predictUrl(targetUrl);

    let savedRecord = null;

    if (getDBStatus()) {
      try {
        savedRecord = await Scan.create({
          user_id: userId,
          submitted_url: targetUrl,
          domain: hostname,
          prediction: predictionResult.prediction,
          confidence: predictionResult.confidence,
          risk_level: predictionResult.risk_level,
          extracted_features: predictionResult.features,
          explanations: predictionResult.explanations || [],
          recommendations: predictionResult.recommendations || [],
        });

        // Audit log
        let eventType = 'LEGITIMATE_SCAN';
        if (predictionResult.prediction === 'PHISHING') eventType = 'MALICIOUS_SCAN_DETECTED';
        else if (predictionResult.prediction === 'SUSPICIOUS') eventType = 'SUSPICIOUS_SCAN_DETECTED';

        await SecurityLog.create({
          event_type: eventType,
          user_id: userId,
          ip_address: req.ip,
          details: { url: targetUrl, prediction: predictionResult.prediction, risk: predictionResult.risk_level },
        });
      } catch (err) {
        console.error('Error persisting scan to MongoDB:', err);
      }
    }

    if (!savedRecord) {
      savedRecord = {
        _id: 'scan_' + Date.now() + Math.random().toString(36).substring(2, 7),
        user_id: userId,
        submitted_url: targetUrl,
        domain: hostname,
        prediction: predictionResult.prediction,
        confidence: predictionResult.confidence,
        risk_level: predictionResult.risk_level,
        extracted_features: predictionResult.features,
        explanations: predictionResult.explanations || [],
        recommendations: predictionResult.recommendations || [],
        created_at: new Date(),
      };
      memoryScans.unshift(savedRecord);
    }

    return res.json({
      id: savedRecord._id,
      url: targetUrl,
      domain: hostname,
      prediction: predictionResult.prediction,
      confidence: predictionResult.confidence,
      risk_level: predictionResult.risk_level,
      features: predictionResult.features,
      explanations: predictionResult.explanations || [],
      recommendations: predictionResult.recommendations || [],
      created_at: savedRecord.created_at,
    });
  } catch (err) {
    console.error('Scan Execution Error:', err);
    return res.status(500).json({ success: false, message: 'Scan pipeline failure.' });
  }
};

// @route   GET /api/scan/history
const getHistory = async (req, res) => {
  try {
    const userId = req.user ? (req.user._id || req.user.id) : null;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required for scan history.' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search;
    const predictionFilter = req.query.prediction;

    if (getDBStatus()) {
      const query = { user_id: userId };
      if (predictionFilter && predictionFilter !== 'ALL') {
        query.prediction = predictionFilter;
      }
      if (search) {
        query.$or = [
          { submitted_url: { $regex: search, $options: 'i' } },
          { domain: { $regex: search, $options: 'i' } },
        ];
      }

      const total = await Scan.countDocuments(query);
      const scans = await Scan.find(query).sort({ created_at: -1 }).skip(skip).limit(limit);

      return res.json({
        success: true,
        scans,
        total,
        page,
        pages: Math.ceil(total / limit),
      });
    } else {
      // Memory fallback
      let userScans = memoryScans.filter(s => String(s.user_id) === String(userId));
      if (predictionFilter && predictionFilter !== 'ALL') {
        userScans = userScans.filter(s => s.prediction === predictionFilter);
      }
      if (search) {
        const sLower = search.toLowerCase();
        userScans = userScans.filter(s => s.submitted_url.toLowerCase().includes(sLower) || s.domain.toLowerCase().includes(sLower));
      }

      const total = userScans.length;
      const paginated = userScans.slice(skip, skip + limit);

      return res.json({
        success: true,
        scans: paginated,
        total,
        page,
        pages: Math.ceil(total / limit),
      });
    }
  } catch (err) {
    console.error('History Query Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve scan history.' });
  }
};

// @route   GET /api/scan/:id
const getScanById = async (req, res) => {
  try {
    const userId = req.user ? (req.user._id || req.user.id) : null;
    const { id } = req.params;

    let scan = null;
    if (getDBStatus()) {
      scan = await Scan.findOne({ _id: id, user_id: userId });
    }
    if (!scan) {
      scan = memoryScans.find(s => String(s._id) === id && String(s.user_id) === String(userId));
    }

    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan record not found or access denied.' });
    }

    return res.json(scan);
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch scan details.' });
  }
};

// @route   DELETE /api/scan/:id
const deleteScan = async (req, res) => {
  try {
    const userId = req.user ? (req.user._id || req.user.id) : null;
    const { id } = req.params;

    if (getDBStatus()) {
      const deleted = await Scan.findOneAndDelete({ _id: id, user_id: userId });
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Record not found or unauthorized.' });
      }
      try {
        await SecurityLog.create({
          event_type: 'SCAN_DELETED',
          user_id: userId,
          details: { scan_id: id },
        });
      } catch (e) {}
    } else {
      const idx = memoryScans.findIndex(s => String(s._id) === id && String(s.user_id) === String(userId));
      if (idx !== -1) memoryScans.splice(idx, 1);
    }

    return res.json({ success: true, message: 'Scan record purged successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting scan record.' });
  }
};

// @route   GET /api/scan/export/csv
const exportCSV = async (req, res) => {
  try {
    const userId = req.user ? (req.user._id || req.user.id) : null;

    let records = [];
    if (getDBStatus()) {
      records = await Scan.find({ user_id: userId }).sort({ created_at: -1 });
    } else {
      records = memoryScans.filter(s => String(s.user_id) === String(userId));
    }

    let csvContent = 'ID,Target URL,Domain,Prediction,Confidence,Risk Level,Created At\n';
    records.forEach(r => {
      const row = [
        `"${r._id}"`,
        `"${r.submitted_url.replace(/"/g, '""')}"`,
        `"${r.domain}"`,
        `"${r.prediction}"`,
        (r.confidence * 100).toFixed(1) + '%',
        `"${r.risk_level}"`,
        `"${new Date(r.created_at).toISOString()}"`,
      ].join(',');
      csvContent += row + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=phishguard_scans_${Date.now()}.csv`);
    return res.send(csvContent);
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to generate CSV export.' });
  }
};

module.exports = { scanUrl, getHistory, getScanById, deleteScan, exportCSV, memoryScans };
