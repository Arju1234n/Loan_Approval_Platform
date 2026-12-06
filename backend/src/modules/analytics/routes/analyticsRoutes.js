const express = require('express');
const { protect, adminOnly } = require('../../../middleware/auth');
const { analytics, modelInfo } = require('../controller/analyticsController');

const router = express.Router();

router.get('/model-info', protect, modelInfo);
router.get('/', protect, adminOnly, analytics);

module.exports = router;
