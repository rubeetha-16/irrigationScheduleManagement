/**
 * Automatic Irrigation Schedule Generator Engine
 * PURELY INTERNAL DATABASE DATA DRIVEN (NO WEATHER APIS)
 * 
 * Uses internal database factors:
 * 1. Crop type & base daily water requirement (Liters/Acre)
 * 2. Soil type (Clay, Sandy, Loamy, Silt, Peat, Chalky retention factors)
 * 3. Land Area (Acres/Hectares conversion)
 * 4. Irrigation Interval (Days)
 * 5. Irrigation Method (Drip, Sprinkler, Furrow, Pivot, Manual efficiency factors)
 * 6. Water Source
 * 7. Crop Growth Stage (Initial, Development, Mid-Season Peak, Late-Season)
 */

// Soil retention & infiltration multipliers
const SOIL_TYPE_FACTORS = {
  sandy: 1.25,   // Drains quickly -> higher volume required per session
  chalky: 1.15,  // Moderately low retention
  loamy: 1.00,   // Ideal baseline retention
  silt: 0.95,    // Good moisture retention
  peat: 0.90,    // High organic matter & moisture holding capacity
  clay: 0.85,    // Dense clay holds water -> lower volume needed per application
};

// Growth stage multipliers based on agronomic crop coefficient (Kc)
const GROWTH_STAGE_FACTORS = {
  initial: 0.65,          // Early seedling/germination phase
  crop_development: 0.90, // Vegetative growth phase
  mid_season: 1.20,       // Peak flowering/fruiting phase (highest water demand)
  late_season: 0.75,      // Maturation/ripening phase
  harvested: 0.00,
};

// Irrigation method delivery efficiency multipliers
const METHOD_EFFICIENCY_FACTORS = {
  drip: 1.00,       // 90-95% direct-root efficiency
  pivot: 1.10,      // Center pivot overhead
  sprinkler: 1.15,  // Evaporation & drift loss factor
  manual: 1.25,     // Manual hose/channel loss
  furrow: 1.30,     // Surface flooding loss
};

// Estimated delivery flow rate in Liters/Minute per Acre
const METHOD_FLOW_RATES_PER_ACRE = {
  drip: 45,       // Micro emitters
  sprinkler: 75,  // High pressure heads
  pivot: 80,      // Pivot nozzles
  manual: 60,     // Hose/pump delivery
  furrow: 100,    // High volume channel flow
};

/**
 * Calculates optimal single session water volume and duration
 * @param {Object} params
 * @param {number} params.areaAcres - Area in acres
 * @param {number} params.baseDailyWaterReqLiters - Base liters per acre daily requirement
 * @param {string} params.soilType - Soil classification
 * @param {string} params.growthStage - Crop stage
 * @param {string} params.irrigationMethod - Method used
 * @param {number} params.intervalDays - Days between irrigations
 * @returns {Object} Calculated metrics
 */
const calculateSessionRequirement = ({
  areaAcres,
  baseDailyWaterReqLiters,
  soilType,
  growthStage,
  irrigationMethod,
  intervalDays = 2,
}) => {
  const soilFactor = SOIL_TYPE_FACTORS[soilType?.toLowerCase()] || 1.00;
  const growthFactor = GROWTH_STAGE_FACTORS[growthStage?.toLowerCase()] || 1.00;
  const methodFactor = METHOD_EFFICIENCY_FACTORS[irrigationMethod?.toLowerCase()] || 1.00;
  const flowRatePerAcre = METHOD_FLOW_RATES_PER_ACRE[irrigationMethod?.toLowerCase()] || 60;

  // Daily water requirement adjusted for soil, growth stage, and application method
  const netDailyRequirementLiters =
    areaAcres * baseDailyWaterReqLiters * soilFactor * growthFactor * methodFactor;

  // Total volume per irrigation session based on interval days
  const sessionWaterVolumeLiters = Math.round(netDailyRequirementLiters * intervalDays);

  // Total delivery flow rate for entire land parcel (L/min)
  const totalFlowRateLMin = Math.max(10, flowRatePerAcre * areaAcres);

  // Duration in minutes required to deliver session volume
  const durationMinutes = Math.max(10, Math.round(sessionWaterVolumeLiters / totalFlowRateLMin));

  return {
    dailyWaterRequirementLiters: Math.round(netDailyRequirementLiters),
    sessionWaterVolumeLiters,
    durationMinutes,
    factors: {
      soilTypeFactor: soilFactor,
      growthStageFactor: growthFactor,
      methodEfficiencyFactor: methodFactor,
      areaInAcres: areaAcres,
      intervalDays,
    },
  };
};

/**
 * Generates array of schedule proposals for a given date range
 * @param {Object} land - Land document
 * @param {Object} crop - Crop document
 * @param {Date} startDate - Start date for schedule generation
 * @param {number} daysAhead - Number of days to generate ahead (default 14)
 */
const generateSchedulesForCrop = (land, crop, startDate = new Date(), daysAhead = 14) => {
  // Convert area to acres if given in hectares
  const areaAcres = land.areaUnit === 'hectares' ? land.area * 2.47105 : land.area;
  const interval = Math.max(1, crop.irrigationIntervalDays || 2);

  const sessionData = calculateSessionRequirement({
    areaAcres,
    baseDailyWaterReqLiters: crop.dailyWaterRequirementLitersPerAcre || 3500,
    soilType: land.soilType,
    growthStage: crop.growthStage,
    irrigationMethod: land.irrigationMethod,
    intervalDays: interval,
  });

  const schedules = [];
  const current = new Date(startDate);

  for (let i = 0; i < daysAhead; i += interval) {
    const scheduledDate = new Date(current);
    scheduledDate.setDate(scheduledDate.getDate() + i);

    schedules.push({
      landId: land._id,
      cropId: crop._id,
      farmerId: land.farmerId,
      scheduledDate,
      startTime: i % 2 === 0 ? '06:00 AM' : '06:30 PM', // Alternate morning/evening for evaporation safety
      durationMinutes: sessionData.durationMinutes,
      waterVolumeLiters: sessionData.sessionWaterVolumeLiters,
      generationType: 'auto',
      status: 'scheduled',
      internalCalculationFactors: sessionData.factors,
      notes: `Auto-generated: ${crop.name} (${crop.growthStage}) on ${land.name} (${land.soilType} soil, ${land.irrigationMethod} method).`,
    });
  }

  return schedules;
};

module.exports = {
  calculateSessionRequirement,
  generateSchedulesForCrop,
  SOIL_TYPE_FACTORS,
  GROWTH_STAGE_FACTORS,
  METHOD_EFFICIENCY_FACTORS,
};
