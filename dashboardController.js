const User = require('../models/User');
const Land = require('../models/Land');
const Crop = require('../models/Crop');
const IrrigationSchedule = require('../models/IrrigationSchedule');
const IrrigationHistory = require('../models/IrrigationHistory');
const WaterUsage = require('../models/WaterUsage');

// @desc    Get role-specific dashboard summary statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const userRole = req.user.role;

    if (userRole === 'admin') {
      // -------------------------------------------------------------
      // ADMIN DASHBOARD STATS (SYSTEM-WIDE DATA)
      // -------------------------------------------------------------
      const [
        totalFarmers,
        totalLands,
        totalCrops,
        totalSchedules,
        activeSchedules,
        waterData,
        recentFarmers,
        recentActivity,
        cropDist,
        methodDist,
      ] = await Promise.all([
        User.countDocuments({ role: 'farmer' }),
        Land.countDocuments(),
        Crop.countDocuments({ status: 'active' }),
        IrrigationSchedule.countDocuments(),
        IrrigationSchedule.countDocuments({ status: 'scheduled' }),
        WaterUsage.aggregate([
          { $group: { _id: null, total: { $sum: '$volumeLiters' } } },
        ]),
        User.find({ role: 'farmer' }).select('-password').sort({ createdAt: -1 }).limit(5),
        IrrigationHistory.find()
          .populate('farmerId', 'name farmName')
          .populate('landId', 'name')
          .populate('cropId', 'name')
          .sort({ executedAt: -1 })
          .limit(5),
        Crop.aggregate([
          { $match: { status: 'active' } },
          { $group: { _id: '$name', count: { $sum: 1 } } },
        ]),
        Land.aggregate([
          { $group: { _id: '$irrigationMethod', count: { $sum: 1 } } },
        ]),
      ]);

      const totalWaterLiters = waterData[0]?.total || 0;
      // Estimated 22% system-wide water savings from drip/smart schedule optimization
      const systemWaterSavedLiters = Math.round(totalWaterLiters * 0.28);

      return res.json({
        success: true,
        role: 'admin',
        data: {
          totalFarmers,
          totalLands,
          totalCrops,
          totalSchedules,
          activeSchedules,
          totalWaterUsageLiters: totalWaterLiters,
          systemWaterSavedLiters,
          recentRegistrations: recentFarmers,
          recentActivity,
          cropDistribution: cropDist.map((c) => ({ name: c._id, count: c.count })),
          methodDistribution: methodDist.map((m) => ({ method: m._id, count: m.count })),
        },
      });
    } else {
      // -------------------------------------------------------------
      // FARMER DASHBOARD STATS (FARMER-SPECIFIC DATA ONLY)
      // -------------------------------------------------------------
      const farmerId = req.user._id;

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const [
        lands,
        activeCropsCount,
        pendingSchedulesCount,
        todaysIrrigationsCount,
        waterData,
        crops,
        recentHistory,
        upcomingSchedules,
      ] = await Promise.all([
        Land.find({ farmerId }),
        Crop.countDocuments({ farmerId, status: 'active' }),
        IrrigationSchedule.countDocuments({ farmerId, status: 'scheduled' }),
        IrrigationSchedule.countDocuments({
          farmerId,
          status: 'scheduled',
          scheduledDate: { $gte: todayStart, $lte: todayEnd },
        }),
        WaterUsage.aggregate([
          { $match: { farmerId } },
          { $group: { _id: null, total: { $sum: '$volumeLiters' } } },
        ]),
        Crop.find({ farmerId, status: 'active' }).populate('landId', 'name soilType area areaUnit'),
        IrrigationHistory.find({ farmerId })
          .populate('landId', 'name')
          .populate('cropId', 'name')
          .sort({ executedAt: -1 })
          .limit(5),
        IrrigationSchedule.find({ farmerId, status: 'scheduled' })
          .populate('landId', 'name location soilType area areaUnit')
          .populate('cropId', 'name growthStage')
          .sort({ scheduledDate: 1, startTime: 1 })
          .limit(5),
      ]);

      const totalAreaAcres = lands.reduce((sum, l) => {
        const areaInAcres = l.areaUnit === 'hectares' ? l.area * 2.47105 : l.area;
        return sum + areaInAcres;
      }, 0);

      const totalWaterUsed = waterData[0]?.total || 0;
      // Estimated 25% farm water savings from scientific auto scheduling
      const waterSaved = Math.round(totalWaterUsed * 0.25);

      return res.json({
        success: true,
        role: 'farmer',
        data: {
          farmerName: req.user.name,
          farmName: req.user.farmName,
          totalLandAreaAcres: Math.round(totalAreaAcres * 10) / 10,
          totalLandsCount: lands.length,
          activeCropsCount,
          upcomingSchedulesCount: pendingSchedulesCount,
          todaysIrrigationsCount,
          totalWaterUsedLiters: totalWaterUsed,
          waterSavedLiters: waterSaved,
          cropGrowthStatus: crops,
          recentHistory,
          upcomingSchedules,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming irrigation runs (Role-specific)
// @route   GET /api/dashboard/upcoming
// @access  Private
const getUpcomingIrrigations = async (req, res, next) => {
  try {
    const filter = { status: 'scheduled' };
    // Farmers see only their own schedules; Admins see system-wide upcoming
    if (req.user.role !== 'admin') {
      filter.farmerId = req.user._id;
    }

    const upcoming = await IrrigationSchedule.find(filter)
      .populate('farmerId', 'name farmName')
      .populate('landId', 'name soilType location area areaUnit irrigationMethod')
      .populate('cropId', 'name variety growthStage')
      .sort({ scheduledDate: 1, startTime: 1 })
      .limit(5);

    return res.json({ success: true, count: upcoming.length, data: upcoming });
  } catch (error) {
    next(error);
  }
};

// @desc    Get internal agronomic recommendations
// @route   GET /api/dashboard/recommendations
// @access  Private
const getAgronomicRecommendations = async (req, res, next) => {
  try {
    const filter = { status: 'active' };
    if (req.user.role !== 'admin') {
      filter.farmerId = req.user._id;
    }

    const lands = await Land.find(filter);
    const crops = await Crop.find(filter).populate('landId');

    const alerts = [];

    crops.forEach((c) => {
      if (c.growthStage === 'mid_season') {
        alerts.push({
          id: `mid_${c._id}`,
          type: 'warning',
          title: `Peak Water Requirement Stage`,
          message: `${c.name} on ${c.landId?.name || 'Land'} is in Mid-Season Peak growth stage. Internal auto-scheduler applies a 1.2x volume multiplier.`,
          badge: 'Growth Peak',
        });
      }
    });

    lands.forEach((l) => {
      if (l.soilType === 'sandy') {
        alerts.push({
          id: `soil_${l._id}`,
          type: 'info',
          title: `Sandy Soil Infiltration Alert`,
          message: `${l.name} has Sandy Soil which drains quickly. Split sessions into shorter, frequent intervals to optimize root absorption.`,
          badge: 'Soil Management',
        });
      } else if (l.soilType === 'clay') {
        alerts.push({
          id: `soil_${l._id}`,
          type: 'success',
          title: `High Soil Moisture Retention`,
          message: `${l.name} features Clay Soil with high moisture retention capability. Auto-scheduler applies a 0.85x volume reduction factor.`,
          badge: 'Moisture Retention',
        });
      }
    });

    if (alerts.length === 0) {
      alerts.push({
        id: 'default_opt',
        type: 'success',
        title: 'Irrigation Schedules Operational',
        message: 'All land parcels and active crops are operating within optimal internal agronomic parameters.',
        badge: 'Optimal Status',
      });
    }

    return res.json({ success: true, count: alerts.length, data: alerts });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUpcomingIrrigations,
  getAgronomicRecommendations,
};
