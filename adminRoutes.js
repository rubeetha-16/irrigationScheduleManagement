const express = require('express');
const router = express.Router();
const { getAllFarmers, deleteFarmerByAdmin } = require('../controllers/farmerController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.get('/farmers', protect, adminOnly, getAllFarmers);
router.delete('/farmers/:id', protect, adminOnly, deleteFarmerByAdmin);

module.exports = router;
