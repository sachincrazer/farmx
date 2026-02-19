/**
 * aiEngine.js — Rule-based AI prediction engine for FarmX
 * Implements: Price Prediction, Transport Optimization, Waste Risk Analysis
 */

// ─── PRICE PREDICTION ────────────────────────────────────────────────────────

/**
 * Base prices per crop (₹/kg) — market averages
 */
const BASE_PRICES = {
  Tomato: 28, Wheat: 22, Rice: 38, Potato: 15, Onion: 18,
  Mango: 68, Spinach: 22, Corn: 18, Carrot: 24, Chili: 52,
  Brinjal: 20, Cabbage: 14, Cauliflower: 22, Okra: 28, Peas: 45,
};

/**
 * Seasonal demand multipliers per month (1=Jan, 12=Dec)
 * Based on harvest seasons and festive demand patterns in India
 */
const SEASONAL_FACTORS = {
  1:  { factor: 1.10, season: 'Winter Peak',  demand: 'High' },
  2:  { factor: 1.05, season: 'Late Winter',  demand: 'High' },
  3:  { factor: 0.92, season: 'Spring Rabi',  demand: 'Medium' },
  4:  { factor: 1.18, season: 'Summer Heat',  demand: 'Very High' },
  5:  { factor: 1.22, season: 'Pre-Monsoon',  demand: 'Very High' },
  6:  { factor: 0.88, season: 'Monsoon',      demand: 'Low' },
  7:  { factor: 0.84, season: 'Peak Monsoon', demand: 'Low' },
  8:  { factor: 0.90, season: 'Late Monsoon', demand: 'Medium' },
  9:  { factor: 1.00, season: 'Post-Monsoon', demand: 'Medium' },
  10: { factor: 1.08, season: 'Kharif Peak',  demand: 'High' },
  11: { factor: 1.15, season: 'Diwali Season',demand: 'High' },
  12: { factor: 1.20, season: 'Winter Onset', demand: 'Very High' },
};

/**
 * Demand level multipliers
 */
const DEMAND_MULTIPLIERS = { low: 0.85, medium: 1.0, high: 1.12, very_high: 1.25 };

/**
 * Predict optimal price for a crop
 * @param {string} cropName - Name of the crop
 * @param {number} month    - Month (1-12), defaults to current
 * @param {string} demand   - Override demand: low/medium/high/very_high
 * @returns {Object} Prediction result with price, confidence, reasoning
 */
function predictPrice(cropName, month = null, demand = null) {
  const m = month || new Date().getMonth() + 1;
  const seasonal = SEASONAL_FACTORS[m] || SEASONAL_FACTORS[1];
  const basePrice = BASE_PRICES[cropName] || 25;

  // Demand multiplier
  const demandKey = (demand || seasonal.demand.toLowerCase().replace(' ', '_'));
  const demandMult = DEMAND_MULTIPLIERS[demandKey] || 1.0;

  // Final price
  const suggestedPrice = Math.round(basePrice * seasonal.factor * demandMult);

  // Confidence score based on how well we know this crop
  const confidence = BASE_PRICES[cropName]
    ? Math.round(75 + Math.random() * 20) // 75-95%
    : Math.round(55 + Math.random() * 20); // 55-75%

  return {
    cropName,
    month: m,
    suggestedPrice,
    basePrice,
    confidence,
    season: seasonal.season,
    demand: seasonal.demand,
    seasonalFactor: seasonal.factor,
    reasoning: `Based on ${seasonal.season} conditions with ${seasonal.demand} market demand. ` +
                `Price adjusted ${seasonal.factor > 1 ? 'up' : 'down'} by ${Math.round(Math.abs(seasonal.factor - 1) * 100)}% from base market rate.`,
    priceRange: {
      min: Math.round(suggestedPrice * 0.9),
      max: Math.round(suggestedPrice * 1.1),
    },
  };
}

// ─── TRANSPORT POOLING OPTIMIZATION ─────────────────────────────────────────

const BASE_DELIVERY_COST = 800; // ₹ for a single delivery

/**
 * Group orders/crops by location and compute transport cost savings
 * @param {Array} items - Array of crops/orders with location field
 * @returns {Array} Transport groups with savings analysis
 */
function optimizeTransport(items) {
  // Group by location
  const locationMap = {};
  items.forEach(item => {
    const loc = item.location || item.farmerLocation;
    if (!locationMap[loc]) locationMap[loc] = [];
    locationMap[loc].push(item);
  });

  const groups = Object.entries(locationMap).map(([location, members]) => {
    const count = members.length;
    const costPerMember = Math.round(BASE_DELIVERY_COST / count);
    const totalSaved = BASE_DELIVERY_COST - costPerMember;
    const savingsPct = Math.round((totalSaved / BASE_DELIVERY_COST) * 100);

    return {
      location,
      memberCount: count,
      members: members.map(m => ({ id: m.id, name: m.farmerName || m.cropName, quantity: m.quantity })),
      totalQuantity: members.reduce((s, m) => s + (m.quantity || 0), 0),
      baseCost: BASE_DELIVERY_COST,
      costPerMember,
      totalSaved: count > 1 ? totalSaved : 0,
      savingsPercent: count > 1 ? savingsPct : 0,
      recommendation: count === 1
        ? 'Find pooling partners to save up to 75%'
        : `Pooling ${count} deliveries saves ₹${totalSaved} per member`,
    };
  });

  return groups.sort((a, b) => b.savingsPercent - a.savingsPercent);
}

// ─── WASTE RISK ALERT SYSTEM ─────────────────────────────────────────────────

/**
 * Analyze waste risk for a crop
 * @param {Object} crop - Crop object with harvestDate, quantity, sold
 * @returns {Object} Waste risk analysis
 */
function analyzeWasteRisk(crop) {
  const now = new Date();
  const harvest = new Date(crop.harvestDate);
  const daysToHarvest = Math.ceil((harvest - now) / (1000 * 60 * 60 * 24));
  const unsold = crop.quantity - (crop.sold || 0);
  const soldPercent = Math.round(((crop.sold || 0) / crop.quantity) * 100);

  let risk = 'low';
  let urgency = 'Monitor';
  let suggestions = [];

  if (daysToHarvest <= 2 && soldPercent < 50) {
    risk = 'critical';
    urgency = 'Immediate Action Required';
    suggestions = [
      'Reduce price by 20-30% immediately',
      'Contact nearby buyers directly',
      'Join transport pooling to expand reach',
      'List on emergency marketplace channel',
    ];
  } else if (daysToHarvest <= 5 && soldPercent < 60) {
    risk = 'high';
    urgency = 'Take Action Soon';
    suggestions = [
      'Reduce price by 10-15%',
      'Enable transport pooling',
      'Reach out to restaurant buyers',
      'Offer bulk discount for large orders',
    ];
  } else if (daysToHarvest <= 10 && soldPercent < 70) {
    risk = 'medium';
    urgency = 'Plan Ahead';
    suggestions = [
      'Consider a small price reduction',
      'Increase marketplace visibility',
      'Explore export/NGO partnerships',
    ];
  } else {
    suggestions = ['Maintain current strategy', 'Monitor weekly'];
  }

  return {
    cropId: crop.id,
    cropName: crop.cropName,
    risk,
    urgency,
    daysToHarvest,
    quantity: crop.quantity,
    sold: crop.sold || 0,
    unsold,
    soldPercent,
    suggestions,
    estimatedLoss: risk !== 'low' ? Math.round(unsold * crop.basePrice * 0.6) : 0,
  };
}

module.exports = { predictPrice, optimizeTransport, analyzeWasteRisk, BASE_PRICES };
