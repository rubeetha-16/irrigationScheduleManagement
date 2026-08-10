const IrrigationHistory = require('../models/IrrigationHistory');
const Land = require('../models/Land');
const WaterUsage = require('../models/WaterUsage');

// @desc    Get execution logs
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const { landId, cropId, startDate, endDate } = req.query;
    const filter = req.user.role === 'admin' ? {} : { farmerId: req.user._id };

    if (landId) filter.landId = landId;
    if (cropId) filter.cropId = cropId;

    if (startDate || endDate) {
      filter.executedAt = {};
      if (startDate) filter.executedAt.$gte = new Date(startDate);
      if (endDate) filter.executedAt.$lte = new Date(endDate);
    }

    const logs = await IrrigationHistory.find(filter)
      .populate('farmerId', 'name farmName')
      .populate('landId', 'name soilType irrigationMethod')
      .populate('cropId', 'name growthStage')
      .sort({ executedAt: -1 });

    return res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Log manual irrigation execution
// @route   POST /api/history
// @access  Private
const createHistoryLog = async (req, res, next) => {
  try {
    const { landId, cropId, actualDurationMinutes, actualWaterVolumeLiters, remarks } = req.body;

    if (!landId || !cropId || !actualDurationMinutes || !actualWaterVolumeLiters) {
      return res.status(400).json({
        success: false,
        message: 'Please provide landId, cropId, actualDurationMinutes, and actualWaterVolumeLiters',
      });
    }

    const land = await Land.findById(landId);

    const log = await IrrigationHistory.create({
      farmerId: req.user._id,
      landId,
      cropId,
      executedAt: new Date(),
      actualDurationMinutes: Number(actualDurationMinutes),
      actualWaterVolumeLiters: Number(actualWaterVolumeLiters),
      executionMethod: land?.irrigationMethod || 'manual',
      status: 'success',
      remarks: remarks || 'Manual execution logged',
    });

    // Also record in WaterUsage
    await WaterUsage.create({
      farmerId: req.user._id,
      landId,
      cropId,
      date: new Date(),
      volumeLiters: Number(actualWaterVolumeLiters),
      source: land?.waterSource || 'well_borehole',
      method: land?.irrigationMethod || 'manual',
    });

    const populated = await IrrigationHistory.findById(log._id)
      .populate('landId', 'name soilType')
      .populate('cropId', 'name');

    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get history statistics
// @route   GET /api/history/stats
// @access  Private
const getHistoryStats = async (req, res, next) => {
  try {
    const stats = await IrrigationHistory.aggregate([
      { $match: { farmerId: req.user._id } },
      {
        $group: {
          _id: null,
          totalExecutions: { $sum: 1 },
          totalWaterLiters: { $sum: '$actualWaterVolumeLiters' },
          totalDurationMinutes: { $sum: '$actualDurationMinutes' },
          avgSessionDuration: { $avg: '$actualDurationMinutes' },
        },
      },
    ]);

    return res.json({
      success: true,
      data: stats[0] || {
        totalExecutions: 0,
        totalWaterLiters: 0,
        totalDurationMinutes: 0,
        avgSessionDuration: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHistory,
  createHistoryLog,
  getHistoryStats,
};
