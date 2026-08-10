const mongoose = require('mongoose');

const historySchema = new mongoose.Schema(
  {
    scheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'IrrigationSchedule',
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    landId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      required: true,
      index: true,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
      index: true,
    },
    executedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    actualDurationMinutes: {
      type: Number,
      required: true,
    },
    actualWaterVolumeLiters: {
      type: Number,
      required: true,
    },
    executionMethod: {
      type: String,
      default: 'drip',
    },
    status: {
      type: String,
      enum: ['success', 'partial', 'failed'],
      default: 'success',
    },
    remarks: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('IrrigationHistory', historySchema);
