const User = require('../models/User');
const Land = require('../models/Land');
const Crop = require('../models/Crop');
const WaterUsage = require('../models/WaterUsage');

// @desc    Get all registered farmers (Admin view)
// @route   GET /api/admin/farmers
// @access  Private/Admin
const getAllFarmers = async (req, res, next) => {
  try {
    const farmers = await User.find({ role: 'farmer' }).select('-password').sort({ createdAt: -1 });

    const farmerDetails = await Promise.all(
      farmers.map(async (farmer) => {
        const [lands, activeCrops, waterData] = await Promise.all([
          Land.find({ farmerId: farmer._id }),
          Crop.countDocuments({ farmerId: farmer._id, status: 'active' }),
          WaterUsage.aggregate([
            { $match: { farmerId: farmer._id } },
            { $group: { _id: null, total: { $sum: '$volumeLiters' } } },
          ]),
        ]);

        const totalAreaAcres = lands.reduce((sum, l) => {
          const areaInAcres = l.areaUnit === 'hectares' ? l.area * 2.47105 : l.area;
          return sum + areaInAcres;
        }, 0);

        return {
          _id: farmer._id,
          name: farmer.name,
          email: farmer.email,
          phone: farmer.phone,
          farmName: farmer.farmName,
          location: farmer.location,
          createdAt: farmer.createdAt,
          totalLandsCount: lands.length,
          totalAreaAcres: Math.round(totalAreaAcres * 10) / 10,
          activeCropsCount: activeCrops,
          totalWaterLiters: waterData[0]?.total || 0,
        };
      })
    );

    return res.json({ success: true, count: farmerDetails.length, data: farmerDetails });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a farmer account and related data (Admin view)
// @route   DELETE /api/admin/farmers/:id
// @access  Private/Admin
const deleteFarmerByAdmin = async (req, res, next) => {
  try {
    const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    await User.findByIdAndDelete(req.params.id);
    await Land.deleteMany({ farmerId: req.params.id });
    await Crop.deleteMany({ farmerId: req.params.id });

    return res.json({ success: true, message: 'Farmer account and associated data removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllFarmers,
  deleteFarmerByAdmin,
};
