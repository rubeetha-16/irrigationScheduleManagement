const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    landId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      required: [true, 'Land is required'],
      index: true,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: [true, 'Crop is required'],
      index: true,
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled date is required'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'], // e.g., "06:00 AM"
      default: '06:00 AM',
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: [1, 'Duration must be positive'],
    },
    waterVolumeLiters: {
      type: Number,
      required: [true, 'Water volume in liters is required'],
      min: [1, 'Water volume must be positive'],
    },
    generationType: {
      type: String,
      enum: ['auto', 'manual'],
      default: 'auto',
    },
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'skipped', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
    internalCalculationFactors: {
      soilTypeFactor: { type: Number, default: 1.0 },
      growthStageFactor: { type: Number, default: 1.0 },
      methodEfficiencyFactor: { type: Number, default: 1.0 },
      areaInAcres: { type: Number },
      intervalDays: { type: Number },
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('IrrigationSchedule', scheduleSchema);
