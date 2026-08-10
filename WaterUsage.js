const mongoose = require('mongoose');

const waterUsageSchema = new mongoose.Schema(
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
      required: true,
      index: true,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    volumeLiters: {
      type: Number,
      required: true,
      min: [0, 'Volume cannot be negative'],
    },
    source: {
      type: String,
      required: true,
      default: 'well_borehole',
    },
    method: {
      type: String,
      default: 'drip',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('WaterUsage', waterUsageSchema);
