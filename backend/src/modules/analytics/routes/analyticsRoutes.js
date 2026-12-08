const express = require('express');
const { protect, adminOnly } = require('../../../middleware/auth');
const { analytics, modelInfo, exportReport } = require('../controller/analyticsController');

const router = express.Router();

router.get('/model-info', protect, modelInfo);
router.get('/export', protect, adminOnly, exportReport);
router.get('/', protect, adminOnly, analytics);

module.exports = router;
