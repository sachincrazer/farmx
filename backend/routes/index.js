/**
 * routes/index.js — All API routes for FarmX
 */

const express = require('express');
const router = express.Router();

const { login, getMe } = require('../controllers/authController');
const { getCrops, getCropById, createCrop, updateCrop } = require('../controllers/cropsController');
const { getOrders, createOrder, updateOrderStatus } = require('../controllers/ordersController');
const { getPricePrediction, getAllPricePredictions, getTransportOptimization, getWasteAlerts } = require('../controllers/aiController');
const { authenticate, authorize } = require('../middleware/auth');

// ─── AUTH ROUTES ─────────────────────────────────────────────────────────────
router.post('/auth/login', login);
router.get('/auth/me', authenticate, getMe);

// ─── CROP ROUTES ─────────────────────────────────────────────────────────────
router.get('/crops', getCrops);                                                         // Public
router.get('/crops/:id', getCropById);                                                  // Public
router.post('/crops', authenticate, authorize('farmer', 'admin'), createCrop);          // Farmer only
router.put('/crops/:id', authenticate, updateCrop);                                     // Farmer/Admin

// ─── ORDER ROUTES ─────────────────────────────────────────────────────────────
router.get('/orders', authenticate, getOrders);                                                          // Auth required
router.post('/orders', authenticate, authorize('buyer', 'restaurant', 'admin'), createOrder);           // Buyer/Restaurant
router.put('/orders/:id/status', authenticate, authorize('farmer', 'admin'), updateOrderStatus);        // Farmer/Admin

// ─── AI ROUTES ────────────────────────────────────────────────────────────────
router.get('/price-predict', getPricePrediction);                          // Public - single crop
router.get('/price-predict/all', getAllPricePredictions);                  // Public - all crops
router.get('/transport-optimize', authenticate, getTransportOptimization); // Auth required
router.get('/waste-alert', authenticate, getWasteAlerts);                  // Auth required

// ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────
router.get('/admin/users', authenticate, authorize('admin'), (req, res) => {
  const db = require('../models/mockDb');
  res.json({ success: true, data: db.getAllUsers() });
});

module.exports = router;
