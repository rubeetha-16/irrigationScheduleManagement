const express = require('express');
const router = express.Router();
const {
  getLands,
  getLandById,
  createLand,
  updateLand,
  deleteLand,
} = require('../controllers/landController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
  .get(protect, getLands)
  .post(protect, createLand);

router.route('/:id')
  .get(protect, getLandById)
  .put(protect, updateLand)
  .delete(protect, deleteLand);

module.exports = router;
