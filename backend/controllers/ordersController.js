/**
 * ordersController.js — Order management
 */

const db = require('../models/mockDb');

/**
 * GET /api/orders
 * Returns orders filtered by current user's role
 */
async function getOrders(req, res) {
  try {
    const filters = {};
    if (req.user.role === 'buyer' || req.user.role === 'restaurant') {
      filters.buyerId = req.user.id;
    } else if (req.user.role === 'farmer') {
      filters.farmerId = req.user.id;
    }
    // Admin sees all orders

    const orders = db.getAllOrders(filters);
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders', error: err.message });
  }
}

/**
 * POST /api/orders
 * Place a new order (buyer/restaurant only)
 */
async function createOrder(req, res) {
  try {
    const { cropId, quantity, transportShared } = req.body;

    if (!cropId || !quantity) {
      return res.status(400).json({ success: false, message: 'cropId and quantity are required' });
    }

    const crop = db.getCropById(cropId);
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });

    const available = crop.quantity - (crop.sold || 0);
    if (Number(quantity) > available) {
      return res.status(400).json({ success: false, message: `Only ${available} kg available` });
    }

    const order = db.createOrder({
      buyerId: req.user.id,
      buyerName: req.user.name,
      cropId,
      cropName: crop.cropName,
      emoji: crop.emoji,
      farmerName: crop.farmerName,
      farmerLocation: crop.location,
      quantity: Number(quantity),
      pricePerKg: crop.basePrice,
      total: Number(quantity) * crop.basePrice,
      transportShared: Boolean(transportShared),
    });

    res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create order', error: err.message });
  }
}

/**
 * PUT /api/orders/:id/status
 * Update order status
 */
async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be: ${validStatuses.join(', ')}` });
    }
    const order = db.updateOrderStatus(req.params.id, status);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order status updated', data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
}

module.exports = { getOrders, createOrder, updateOrderStatus };
