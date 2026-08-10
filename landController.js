const Land = require('../models/Land');
const Crop = require('../models/Crop');
const IrrigationSchedule = require('../models/IrrigationSchedule');

// @desc    Get all lands for logged farmer
// @route   GET /api/lands
// @access  Private
const getLands = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { farmerId: req.user._id };
    const lands = await Land.find(filter).populate('farmerId', 'name farmName email').sort({ createdAt: -1 });
    return res.json({ success: true, count: lands.length, data: lands });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single land parcel details
// @route   GET /api/lands/:id
// @access  Private
const getLandById = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmerId: req.user._id };
    const land = await Land.findOne(filter).populate('farmerId', 'name farmName email');
    if (!land) {
      return res.status(404).json({ success: false, message: 'Land parcel not found' });
    }
    const crops = await Crop.find({ landId: land._id, status: 'active' });
    return res.json({ success: true, data: { land, activeCrops: crops } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new agricultural land
// @route   POST /api/lands
// @access  Private
const createLand = async (req, res, next) => {
  try {
    const { name, location, area, areaUnit, soilType, waterSource, irrigationMethod, status, notes } = req.body;

    if (!name || !location || !area || !soilType || !waterSource || !irrigationMethod) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required land details (name, location, area, soilType, waterSource, irrigationMethod)',
      });
    }

    const land = await Land.create({
      farmerId: req.user._id,
      name,
      location,
      area: Number(area),
      areaUnit: areaUnit || 'acres',
      soilType,
      waterSource,
      irrigationMethod,
      status: status || 'active',
      notes: notes || '',
    });

    return res.status(201).json({ success: true, data: land });
  } catch (error) {
    next(error);
  }
};

// @desc    Update land details
// @route   PUT /api/lands/:id
// @access  Private
const updateLand = async (req, res, next) => {
  try {
    let land = await Land.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!land) {
      return res.status(404).json({ success: false, message: 'Land parcel not found' });
    }

    land = await Land.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    return res.json({ success: true, data: land });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete land parcel
// @route   DELETE /api/lands/:id
// @access  Private
const deleteLand = async (req, res, next) => {
  try {
    const land = await Land.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!land) {
      return res.status(404).json({ success: false, message: 'Land parcel not found' });
    }

    await Land.findByIdAndDelete(req.params.id);
    await Crop.deleteMany({ landId: req.params.id });
    await IrrigationSchedule.deleteMany({ landId: req.params.id });

    return res.json({ success: true, message: 'Land parcel and related data removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLands,
  getLandById,
  createLand,
  updateLand,
  deleteLand,
};
