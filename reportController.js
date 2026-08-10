const Land = require('../models/Land');
const Crop = require('../models/Crop');
const IrrigationSchedule = require('../models/IrrigationSchedule');
const IrrigationHistory = require('../models/IrrigationHistory');
const WaterUsage = require('../models/WaterUsage');

// @desc    Get consolidated summary report
// @route   GET /api/reports/summary
// @access  Private
const getSummaryReport = async (req, res, next) => {
  try {
    const farmerId = req.user._id;
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
    }

    const scheduleMatch = { farmerId };
    if (startDate || endDate) scheduleMatch.scheduledDate = dateFilter;

    const historyMatch = { farmerId };
    if (startDate || endDate) historyMatch.executedAt = dateFilter;

    const usageMatch = { farmerId };
    if (startDate || endDate) usageMatch.date = dateFilter;

    const [lands, crops, schedules, histories, waterUsage] = await Promise.all([
      Land.find({ farmerId }),
      Crop.find({ farmerId }).populate('landId', 'name'),
      IrrigationSchedule.find(scheduleMatch).populate('landId', 'name').populate('cropId', 'name'),
      IrrigationHistory.find(historyMatch).populate('landId', 'name').populate('cropId', 'name'),
      WaterUsage.find(usageMatch).populate('landId', 'name').populate('cropId', 'name'),
    ]);

    const totalScheduledVolume = schedules.reduce((sum, s) => sum + (s.waterVolumeLiters || 0), 0);
    const totalExecutedVolume = histories.reduce((sum, h) => sum + (h.actualWaterVolumeLiters || 0), 0);

    const completedSchedulesCount = schedules.filter((s) => s.status === 'completed').length;
    const skippedSchedulesCount = schedules.filter((s) => s.status === 'skipped').length;
    const pendingSchedulesCount = schedules.filter((s) => s.status === 'scheduled').length;

    // Grouping water usage by Land parcel
    const landWaterSummary = {};
    waterUsage.forEach((u) => {
      const landName = u.landId?.name || 'Unassigned Land';
      if (!landWaterSummary[landName]) {
        landWaterSummary[landName] = 0;
      }
      landWaterSummary[landName] += u.volumeLiters || 0;
    });

    return res.json({
      success: true,
      data: {
        reportGeneratedAt: new Date(),
        farmerName: req.user.name,
        farmName: req.user.farmName,
        totals: {
          totalLands: lands.length,
          totalCrops: crops.length,
          totalSchedulesCount: schedules.length,
          completedSchedulesCount,
          skippedSchedulesCount,
          pendingSchedulesCount,
          totalScheduledVolumeLiters: totalScheduledVolume,
          totalExecutedVolumeLiters: totalExecutedVolume,
        },
        landWaterSummary,
        recentExecutions: histories.slice(0, 10),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummaryReport,
};
