const express = require('express');
const router = express.Router();
const { scanUrl, getHistory, getScanById, deleteScan, exportCSV } = require('../controllers/scanController');
const { protect, optionalAuth } = require('../middleware/auth');
const { validateUrlInput } = require('../middleware/urlValidator');

router.post('/', optionalAuth, validateUrlInput, scanUrl);
router.get('/history', protect, getHistory);
router.get('/export/csv', protect, exportCSV);
router.get('/:id', protect, getScanById);
router.delete('/:id', protect, deleteScan);

module.exports = router;
