const mongoose = require('mongoose');

const landSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Land parcel name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    area: {
      type: Number,
      required: [true, 'Land area is required'],
      min: [0.01, 'Area must be greater than 0'],
    },
    areaUnit: {
      type: String,
      enum: ['acres', 'hectares'],
      default: 'acres',
    },
    soilType: {
      type: String,
      enum: ['clay', 'sandy', 'loamy', 'silt', 'peat', 'chalky'],
      required: [true, 'Soil type is required'],
    },
    waterSource: {
      type: String,
      enum: ['well_borehole', 'river_canal', 'rainwater_tank', 'municipal', 'drip_reservoir'],
      required: [true, 'Water source is required'],
    },
    irrigationMethod: {
      type: String,
      enum: ['drip', 'sprinkler', 'furrow', 'pivot', 'manual'],
      required: [true, 'Irrigation method is required'],
    },
    status: {
      type: String,
      enum: ['active', 'fallow', 'under_maintenance'],
      default: 'active',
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

module.exports = mongoose.model('Land', landSchema);
