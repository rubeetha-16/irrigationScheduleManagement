const express = require('express');
const router = express.Router();
const {
  getHistory,
  createHistoryLog,
  getHistoryStats,
} = require('../controllers/historyController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
  .get(protect, getHistory)
  .post(protect, createHistoryLog);

router.get('/stats', protect, getHistoryStats);

module.exports = router;
