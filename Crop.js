const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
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
      required: [true, 'Associated Land parcel is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
      default: 'Standard Variety',
    },
    plantingDate: {
      type: Date,
      required: [true, 'Planting date is required'],
    },
    expectedHarvestDate: {
      type: Date,
    },
    growthStage: {
      type: String,
      enum: ['initial', 'crop_development', 'mid_season', 'late_season', 'harvested'],
      default: 'initial',
    },
    dailyWaterRequirementLitersPerAcre: {
      type: Number,
      required: [true, 'Daily water requirement (L/acre) is required'],
      min: [1, 'Water requirement must be positive'],
      default: 3500,
    },
    irrigationIntervalDays: {
      type: Number,
      required: [true, 'Irrigation interval in days is required'],
      min: [1, 'Interval must be at least 1 day'],
      default: 2,
    },
    status: {
      type: String,
      enum: ['active', 'harvested', 'archived'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Crop', cropSchema);
