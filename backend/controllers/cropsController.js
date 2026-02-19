/**
 * cropsController.js — CRUD operations for crops
 */

const db = require('../models/mockDb');
const { predictPrice } = require('../utils/aiEngine');

const CROP_EMOJIS = {
  Tomato: '🍅', Wheat: '🌾', Rice: '🍚', Potato: '🥔', Onion: '🧅',
  Mango: '🥭', Spinach: '🥬', Corn: '🌽', Carrot: '🥕', Chili: '🌶️',
  Brinjal: '🍆', Cabbage: '🥦', Cauliflower: '🥦', Okra: '🌿', Peas: '🟢',
};

/**
 * GET /api/crops
 * Returns all crops with optional filters
 */
async function getCrops(req, res) {
  try {
    const { cropName, location, maxPrice, farmerId } = req.query;
    const filters = {};
    if (cropName) filters.cropName = cropName;
    if (location) filters.location = location;
    if (maxPrice) filters.maxPrice = maxPrice;
    if (farmerId) filters.farmerId = farmerId;

    const crops = db.getAllCrops(filters);
    res.json({ success: true, count: crops.length, data: crops });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch crops', error: err.message });
  }
}

/**
 * GET /api/crops/:id
 */
async function getCropById(req, res) {
  try {
    const crop = db.getCropById(req.params.id);
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, data: crop });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
}

/**
 * POST /api/crops
 * Creates a new crop listing (farmer only)
 */
async function createCrop(req, res) {
  try {
    const { cropName, quantity, harvestDate, location, basePrice, transport } = req.body;

    if (!cropName || !quantity || !harvestDate || !location || !basePrice) {
      return res.status(400).json({ success: false, message: 'All fields are required: cropName, quantity, harvestDate, location, basePrice' });
    }

    // AI price prediction
    const prediction = predictPrice(cropName);

    const crop = db.createCrop({
      farmerId: req.user.id,
      farmerName: req.user.name,
      cropName,
      emoji: CROP_EMOJIS[cropName] || '🌿',
      quantity: Number(quantity),
      harvestDate,
      location,
      basePrice: Number(basePrice),
      aiSuggestedPrice: prediction.suggestedPrice,
      transport: Boolean(transport),
    });

    res.status(201).json({
      success: true,
      message: 'Crop listed successfully',
      data: crop,
      aiSuggestion: prediction,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create crop', error: err.message });
  }
}

/**
 * PUT /api/crops/:id
 * Update a crop (owner only)
 */
async function updateCrop(req, res) {
  try {
    const crop = db.getCropById(req.params.id);
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    if (crop.farmerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this crop' });
    }
    const updated = db.updateCrop(req.params.id, req.body);
    res.json({ success: true, message: 'Crop updated', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
}

module.exports = { getCrops, getCropById, createCrop, updateCrop };
