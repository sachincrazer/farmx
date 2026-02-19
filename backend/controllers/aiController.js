/**
 * aiController.js — AI-powered feature endpoints
 */

const db = require('../models/mockDb');
const { predictPrice, optimizeTransport, analyzeWasteRisk, BASE_PRICES } = require('../utils/aiEngine');

/**
 * GET /api/price-predict?cropName=Tomato&month=3&demand=high
 */
async function getPricePrediction(req, res) {
  try {
    const { cropName, month, demand } = req.query;
    if (!cropName) {
      return res.status(400).json({ success: false, message: 'cropName is required' });
    }
    const result = predictPrice(cropName, month ? Number(month) : null, demand);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Prediction failed', error: err.message });
  }
}

/**
 * GET /api/price-predict/all - Get predictions for all crops
 */
async function getAllPricePredictions(req, res) {
  try {
    const { month } = req.query;
    const m = month ? Number(month) : new Date().getMonth() + 1;
    const predictions = Object.keys(BASE_PRICES).map(crop => predictPrice(crop, m));
    res.json({ success: true, month: m, data: predictions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Prediction failed', error: err.message });
  }
}

/**
 * GET /api/transport-optimize
 * Optimize transport grouping for crops with transport=true
 */
async function getTransportOptimization(req, res) {
  try {
    const { type = 'crops' } = req.query;

    let items;
    if (type === 'orders') {
      items = db.getAllOrders({ transportShared: true });
    } else {
      items = db.getAllCrops({ transport: true });
    }

    if (items.length === 0) {
      return res.json({ success: true, message: 'No items available for transport pooling', data: [] });
    }

    const groups = optimizeTransport(items);
    const totalSavings = groups.reduce((s, g) => s + g.totalSaved, 0);

    res.json({
      success: true,
      summary: {
        totalGroups: groups.length,
        totalItems: items.length,
        totalSavings,
      },
      data: groups,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Optimization failed', error: err.message });
  }
}

/**
 * GET /api/waste-alert
 * Analyze waste risk for all crops (or farmer's crops)
 */
async function getWasteAlerts(req, res) {
  try {
    const filters = {};
    if (req.user.role === 'farmer') filters.farmerId = req.user.id;

    const crops = db.getAllCrops(filters);
    const alerts = crops.map(analyzeWasteRisk);

    // Sort by risk severity
    const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    alerts.sort((a, b) => riskOrder[a.risk] - riskOrder[b.risk]);

    const summary = {
      critical: alerts.filter(a => a.risk === 'critical').length,
      high:     alerts.filter(a => a.risk === 'high').length,
      medium:   alerts.filter(a => a.risk === 'medium').length,
      low:      alerts.filter(a => a.risk === 'low').length,
      totalEstimatedLoss: alerts.reduce((s, a) => s + a.estimatedLoss, 0),
    };

    res.json({ success: true, summary, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Waste analysis failed', error: err.message });
  }
}

module.exports = { getPricePrediction, getAllPricePredictions, getTransportOptimization, getWasteAlerts };
