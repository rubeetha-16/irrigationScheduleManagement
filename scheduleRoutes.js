const express = require('express');
const router = express.Router();
const {
  getSchedules,
  createManualSchedule,
  generateAutoSchedules,
  updateScheduleStatus,
  deleteSchedule,
} = require('../controllers/scheduleController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
  .get(protect, getSchedules)
  .post(protect, createManualSchedule);

router.post('/generate-auto', protect, generateAutoSchedules);
router.patch('/:id/status', protect, updateScheduleStatus);
router.delete('/:id', protect, deleteSchedule);

module.exports = router;
