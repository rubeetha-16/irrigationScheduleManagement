const WaterUsage = require('../models/WaterUsage');

// @desc    Get water usage logs / time-series
// @route   GET /api/water-usage
// @access  Private
const getWaterUsage = async (req, res, next) => {
  try {
    const { landId, startDate, endDate } = req.query;
    const filter = req.user.role === 'admin' ? {} : { farmerId: req.user._id };

    if (landId) filter.landId = landId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const usage = await WaterUsage.find(filter)
      .populate('farmerId', 'name farmName')
      .populate('landId', 'name location soilType')
      .populate('cropId', 'name growthStage')
      .sort({ date: -1 });

    return res.json({ success: true, count: usage.length, data: usage });
  } catch (error) {
    next(error);
  }
};

// @desc    Get water usage analytics and breakdown by land parcel & water source
// @route   GET /api/water-usage/analytics
// @access  Private
const getWaterAnalytics = async (req, res, next) => {
  try {
    const matchRule = req.user.role === 'admin' ? {} : { farmerId: req.user._id };

    // 1. Total volume by Land Parcel
    const landBreakdown = await WaterUsage.aggregate([
      { $match: matchRule },
      {
        $group: {
          _id: '$landId',
          totalVolumeLiters: { $sum: '$volumeLiters' },
          sessionCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'lands',
          localField: '_id',
          foreignField: '_id',
          as: 'landInfo',
        },
      },
      { $unwind: '$landInfo' },
      {
        $project: {
          landId: '$_id',
          landName: '$landInfo.name',
          soilType: '$landInfo.soilType',
          irrigationMethod: '$landInfo.irrigationMethod',
          totalVolumeLiters: 1,
          sessionCount: 1,
        },
      },
    ]);

    // 2. Breakdown by Water Source
    const sourceBreakdown = await WaterUsage.aggregate([
      { $match: matchRule },
      {
        $group: {
          _id: '$source',
          totalVolumeLiters: { $sum: '$volumeLiters' },
          count: { $sum: 1 },
        },
      },
    ]);

    // 3. Daily trends (Last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trendMatch = { ...matchRule, date: { $gte: thirtyDaysAgo } };

    const dailyTrend = await WaterUsage.aggregate([
      { $match: trendMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          totalVolume: { $sum: '$volumeLiters' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.json({
      success: true,
      data: {
        landBreakdown,
        sourceBreakdown,
        dailyTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWaterUsage,
  getWaterAnalytics,
};
