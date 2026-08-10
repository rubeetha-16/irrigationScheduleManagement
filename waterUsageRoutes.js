const express = require('express');
const router = express.Router();
const {
  getWaterUsage,
  getWaterAnalytics,
} = require('../controllers/waterUsageController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getWaterUsage);
router.get('/analytics', protect, getWaterAnalytics);

module.exports = router;
