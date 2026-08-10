const Crop = require('../models/Crop');
const Land = require('../models/Land');

// @desc    Get all crops for farmer
// @route   GET /api/crops
// @access  Private
const getCrops = async (req, res, next) => {
  try {
    const { landId, status } = req.query;
    const filter = req.user.role === 'admin' ? {} : { farmerId: req.user._id };
    if (landId) filter.landId = landId;
    if (status) filter.status = status;

    const crops = await Crop.find(filter)
      .populate('farmerId', 'name farmName')
      .populate('landId', 'name location area areaUnit soilType irrigationMethod waterSource')
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: crops.length, data: crops });
  } catch (error) {
    next(error);
  }
};

// @desc    Get crop by ID
// @route   GET /api/crops/:id
// @access  Private
const getCropById = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmerId: req.user._id };
    const crop = await Crop.findOne(filter)
      .populate('farmerId', 'name farmName')
      .populate('landId', 'name location area soilType irrigationMethod waterSource');
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop record not found' });
    }
    return res.json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new crop record
// @route   POST /api/crops
// @access  Private
const createCrop = async (req, res, next) => {
  try {
    const {
      landId,
      name,
      variety,
      plantingDate,
      expectedHarvestDate,
      growthStage,
      dailyWaterRequirementLitersPerAcre,
      irrigationIntervalDays,
    } = req.body;

    if (!landId || !name || !plantingDate) {
      return res.status(400).json({
        success: false,
        message: 'Please specify landId, crop name, and planting date',
      });
    }

    const land = await Land.findOne({ _id: landId, farmerId: req.user._id });
    if (!land) {
      return res.status(404).json({ success: false, message: 'Associated Land parcel not found' });
    }

    const crop = await Crop.create({
      farmerId: req.user._id,
      landId,
      name,
      variety: variety || 'Standard Variety',
      plantingDate: new Date(plantingDate),
      expectedHarvestDate: expectedHarvestDate ? new Date(expectedHarvestDate) : null,
      growthStage: growthStage || 'initial',
      dailyWaterRequirementLitersPerAcre: Number(dailyWaterRequirementLitersPerAcre) || 3500,
      irrigationIntervalDays: Number(irrigationIntervalDays) || 2,
    });

    const populatedCrop = await Crop.findById(crop._id).populate('landId', 'name area soilType irrigationMethod');

    return res.status(201).json({ success: true, data: populatedCrop });
  } catch (error) {
    next(error);
  }
};

// @desc    Update crop info or growth stage
// @route   PUT /api/crops/:id
// @access  Private
const updateCrop = async (req, res, next) => {
  try {
    let crop = await Crop.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop record not found' });
    }

    crop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('landId', 'name area soilType irrigationMethod');

    return res.json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete crop record
// @route   DELETE /api/crops/:id
// @access  Private
const deleteCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop record not found' });
    }

    await Crop.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Crop record deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCrops,
  getCropById,
  createCrop,
  updateCrop,
  deleteCrop,
};
