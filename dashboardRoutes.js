const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUpcomingIrrigations,
  getAgronomicRecommendations,
} = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/stats', protect, getDashboardStats);
router.get('/upcoming', protect, getUpcomingIrrigations);
router.get('/recommendations', protect, getAgronomicRecommendations);

module.exports = router;
