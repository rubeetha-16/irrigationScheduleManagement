const IrrigationSchedule = require('../models/IrrigationSchedule');
const IrrigationHistory = require('../models/IrrigationHistory');
const WaterUsage = require('../models/WaterUsage');
const Land = require('../models/Land');
const Crop = require('../models/Crop');
const { generateSchedulesForCrop, calculateSessionRequirement } = require('../services/scheduleEngine');

// @desc    Get all irrigation schedules with filters
// @route   GET /api/schedules
// @access  Private
const getSchedules = async (req, res, next) => {
  try {
    const { landId, cropId, status, startDate, endDate } = req.query;
    const filter = req.user.role === 'admin' ? {} : { farmerId: req.user._id };

    if (landId) filter.landId = landId;
    if (cropId) filter.cropId = cropId;
    if (status) filter.status = status;

    if (startDate || endDate) {
      filter.scheduledDate = {};
      if (startDate) filter.scheduledDate.$gte = new Date(startDate);
      if (endDate) filter.scheduledDate.$lte = new Date(endDate);
    }

    const schedules = await IrrigationSchedule.find(filter)
      .populate('farmerId', 'name farmName')
      .populate('landId', 'name location area areaUnit soilType waterSource irrigationMethod')
      .populate('cropId', 'name variety growthStage dailyWaterRequirementLitersPerAcre irrigationIntervalDays')
      .sort({ scheduledDate: 1, startTime: 1 });

    return res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    next(error);
  }
};

// @desc    Create manual irrigation schedule
// @route   POST /api/schedules
// @access  Private
const createManualSchedule = async (req, res, next) => {
  try {
    const { landId, cropId, scheduledDate, startTime, durationMinutes, waterVolumeLiters, notes } = req.body;

    if (!landId || !cropId || !scheduledDate || !durationMinutes || !waterVolumeLiters) {
      return res.status(400).json({
        success: false,
        message: 'Please provide landId, cropId, scheduledDate, durationMinutes, and waterVolumeLiters',
      });
    }

    const schedule = await IrrigationSchedule.create({
      farmerId: req.user._id,
      landId,
      cropId,
      scheduledDate: new Date(scheduledDate),
      startTime: startTime || '06:00 AM',
      durationMinutes: Number(durationMinutes),
      waterVolumeLiters: Number(waterVolumeLiters),
      generationType: 'manual',
      status: 'scheduled',
      notes: notes || '',
    });

    const populated = await IrrigationSchedule.findById(schedule._id)
      .populate('landId', 'name soilType irrigationMethod')
      .populate('cropId', 'name growthStage');

    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate automatic irrigation schedules for land & crop (INTERNAL DB DRIVEN)
// @route   POST /api/schedules/generate-auto
// @access  Private
const generateAutoSchedules = async (req, res, next) => {
  try {
    const { landId, cropId, daysAhead } = req.body;

    if (!landId || !cropId) {
      return res.status(400).json({ success: false, message: 'Please specify landId and cropId' });
    }

    const land = await Land.findOne({ _id: landId, farmerId: req.user._id });
    if (!land) {
      return res.status(404).json({ success: false, message: 'Land parcel not found' });
    }

    const crop = await Crop.findOne({ _id: cropId, farmerId: req.user._id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    // Call schedule engine using purely internal database data
    const proposedSchedules = generateSchedulesForCrop(
      land,
      crop,
      new Date(),
      Number(daysAhead) || 14
    );

    // Save schedules into database
    const createdSchedules = await IrrigationSchedule.insertMany(proposedSchedules);

    return res.status(201).json({
      success: true,
      count: createdSchedules.length,
      message: `Generated ${createdSchedules.length} automatic irrigation schedules based on soil (${land.soilType}), crop (${crop.name}), and growth stage (${crop.growthStage}).`,
      data: createdSchedules,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update schedule status (Mark Completed, Skipped, Cancelled)
// @route   PATCH /api/schedules/:id/status
// @access  Private
const updateScheduleStatus = async (req, res, next) => {
  try {
    const { status, actualDurationMinutes, actualWaterVolumeLiters, remarks } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Please provide status' });
    }

    const schedule = await IrrigationSchedule.findOne({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Irrigation schedule not found' });
    }

    schedule.status = status;
    await schedule.save();

    // If marked completed, automatically create IrrigationHistory log & WaterUsage record!
    if (status === 'completed') {
      const finalDuration = actualDurationMinutes ? Number(actualDurationMinutes) : schedule.durationMinutes;
      const finalVolume = actualWaterVolumeLiters ? Number(actualWaterVolumeLiters) : schedule.waterVolumeLiters;

      const land = await Land.findById(schedule.landId);

      // Create history log
      await IrrigationHistory.create({
        scheduleId: schedule._id,
        farmerId: req.user._id,
        landId: schedule.landId,
        cropId: schedule.cropId,
        executedAt: new Date(),
        actualDurationMinutes: finalDuration,
        actualWaterVolumeLiters: finalVolume,
        executionMethod: land?.irrigationMethod || 'drip',
        status: 'success',
        remarks: remarks || `Schedule #${schedule._id} completed`,
      });

      // Create daily water usage metric
      await WaterUsage.create({
        farmerId: req.user._id,
        landId: schedule.landId,
        cropId: schedule.cropId,
        date: new Date(),
        volumeLiters: finalVolume,
        source: land?.waterSource || 'well_borehole',
        method: land?.irrigationMethod || 'drip',
      });
    }

    const updated = await IrrigationSchedule.findById(schedule._id)
      .populate('landId', 'name location soilType irrigationMethod')
      .populate('cropId', 'name growthStage');

    return res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete schedule entry
// @route   DELETE /api/schedules/:id
// @access  Private
const deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await IrrigationSchedule.findOne({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Irrigation schedule not found' });
    }

    await IrrigationSchedule.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Schedule entry deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSchedules,
  createManualSchedule,
  generateAutoSchedules,
  updateScheduleStatus,
  deleteSchedule,
};
