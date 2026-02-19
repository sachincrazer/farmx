/**
 * mockDb.js — In-memory mock database for FarmX
 * Simulates MongoDB collections using plain JS arrays.
 * Replace with real MongoDB/Mongoose in production.
 */

const { v4: uuidv4 } = require('uuid');

// ─── SEED DATA ───────────────────────────────────────────────────────────────

const users = [
  { id: 'u1', name: 'Ravi Kumar',    email: 'ravi@farm.com',    password: 'password123', role: 'farmer',     location: 'Nashik',     phone: '9876540001' },
  { id: 'u2', name: 'Sunita Devi',   email: 'sunita@farm.com',  password: 'password123', role: 'farmer',     location: 'Pune',       phone: '9876540002' },
  { id: 'u3', name: 'Arjun Singh',   email: 'arjun@farm.com',   password: 'password123', role: 'farmer',     location: 'Nashik',     phone: '9876540003' },
  { id: 'u4', name: 'Priya Sharma',  email: 'priya@buyer.com',  password: 'password123', role: 'buyer',      location: 'Mumbai',     phone: '9876540004' },
  { id: 'u5', name: 'Green Bowl',    email: 'green@resto.com',  password: 'password123', role: 'restaurant', location: 'Mumbai',     phone: '9876540005' },
  { id: 'u6', name: 'Admin User',    email: 'admin@farmx.com',  password: 'admin123',    role: 'admin',      location: 'Bangalore',  phone: '9876540006' },
  { id: 'u7', name: 'Mahesh Rao',    email: 'mahesh@farm.com',  password: 'password123', role: 'farmer',     location: 'Satara',     phone: '9876540007' },
  { id: 'u8', name: 'FreshMart',     email: 'fresh@buyer.com',  password: 'password123', role: 'buyer',      location: 'Pune',       phone: '9876540008' },
];

const crops = [
  { id: 'c1', farmerId: 'u1', farmerName: 'Ravi Kumar',   cropName: 'Tomato',  emoji: '🍅', quantity: 200, harvestDate: '2025-03-15', location: 'Nashik',   basePrice: 28, aiSuggestedPrice: 32, transport: true,  sold: 60,  status: 'available', createdAt: new Date(Date.now() - 86400000 * 2) },
  { id: 'c2', farmerId: 'u2', farmerName: 'Sunita Devi',  cropName: 'Wheat',   emoji: '🌾', quantity: 500, harvestDate: '2025-03-20', location: 'Pune',     basePrice: 22, aiSuggestedPrice: 25, transport: false, sold: 300, status: 'available', createdAt: new Date(Date.now() - 86400000 * 3) },
  { id: 'c3', farmerId: 'u3', farmerName: 'Arjun Singh',  cropName: 'Onion',   emoji: '🧅', quantity: 350, harvestDate: '2025-02-28', location: 'Nashik',   basePrice: 18, aiSuggestedPrice: 20, transport: true,  sold: 100, status: 'available', createdAt: new Date(Date.now() - 86400000 * 1) },
  { id: 'c4', farmerId: 'u1', farmerName: 'Ravi Kumar',   cropName: 'Mango',   emoji: '🥭', quantity: 120, harvestDate: '2025-04-10', location: 'Nashik',   basePrice: 65, aiSuggestedPrice: 72, transport: true,  sold: 80,  status: 'available', createdAt: new Date(Date.now() - 86400000 * 4) },
  { id: 'c5', farmerId: 'u7', farmerName: 'Mahesh Rao',   cropName: 'Potato',  emoji: '🥔', quantity: 400, harvestDate: '2025-03-25', location: 'Satara',   basePrice: 15, aiSuggestedPrice: 17, transport: false, sold: 50,  status: 'available', createdAt: new Date(Date.now() - 86400000 * 5) },
  { id: 'c6', farmerId: 'u2', farmerName: 'Sunita Devi',  cropName: 'Spinach', emoji: '🥬', quantity: 80,  harvestDate: '2025-02-25', location: 'Pune',     basePrice: 24, aiSuggestedPrice: 26, transport: true,  sold: 60,  status: 'available', createdAt: new Date(Date.now() - 86400000 * 1) },
  { id: 'c7', farmerId: 'u3', farmerName: 'Arjun Singh',  cropName: 'Chili',   emoji: '🌶️', quantity: 150, harvestDate: '2025-04-05', location: 'Nashik',   basePrice: 55, aiSuggestedPrice: 60, transport: false, sold: 20,  status: 'available', createdAt: new Date() },
  { id: 'c8', farmerId: 'u7', farmerName: 'Mahesh Rao',   cropName: 'Corn',    emoji: '🌽', quantity: 300, harvestDate: '2025-03-30', location: 'Satara',   basePrice: 18, aiSuggestedPrice: 19, transport: true,  sold: 90,  status: 'available', createdAt: new Date(Date.now() - 86400000 * 6) },
];

const orders = [
  { id: 'o1', buyerId: 'u4', buyerName: 'Priya Sharma', cropId: 'c1', cropName: 'Tomato', emoji: '🍅', farmerName: 'Ravi Kumar', farmerLocation: 'Nashik', quantity: 40, pricePerKg: 28, total: 1120, transportShared: true,  status: 'delivered',  createdAt: new Date(Date.now() - 86400000 * 2) },
  { id: 'o2', buyerId: 'u5', buyerName: 'Green Bowl',   cropId: 'c2', cropName: 'Wheat',  emoji: '🌾', farmerName: 'Sunita Devi', farmerLocation: 'Pune', quantity: 200, pricePerKg: 22, total: 4400, transportShared: false, status: 'confirmed',  createdAt: new Date(Date.now() - 86400000 * 1) },
  { id: 'o3', buyerId: 'u8', buyerName: 'FreshMart',    cropId: 'c3', cropName: 'Onion',  emoji: '🧅', farmerName: 'Arjun Singh', farmerLocation: 'Nashik', quantity: 80, pricePerKg: 18, total: 1440, transportShared: true,  status: 'pending',    createdAt: new Date() },
];

// ─── DATABASE METHODS ────────────────────────────────────────────────────────

const db = {
  // Users
  findUserByEmail: (email) => users.find(u => u.email === email),
  findUserById: (id) => users.find(u => u.id === id),
  getAllUsers: () => users.filter(u => u.role !== 'admin'),

  // Crops
  getAllCrops: (filters = {}) => {
    let result = [...crops];
    if (filters.cropName) result = result.filter(c => c.cropName.toLowerCase().includes(filters.cropName.toLowerCase()));
    if (filters.location) result = result.filter(c => c.location.toLowerCase().includes(filters.location.toLowerCase()));
    if (filters.farmerId) result = result.filter(c => c.farmerId === filters.farmerId);
    if (filters.maxPrice) result = result.filter(c => c.basePrice <= Number(filters.maxPrice));
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  getCropById: (id) => crops.find(c => c.id === id),
  createCrop: (data) => {
    const crop = { id: uuidv4(), ...data, sold: 0, status: 'available', createdAt: new Date() };
    crops.push(crop);
    return crop;
  },
  updateCrop: (id, data) => {
    const idx = crops.findIndex(c => c.id === id);
    if (idx === -1) return null;
    crops[idx] = { ...crops[idx], ...data };
    return crops[idx];
  },

  // Orders
  getAllOrders: (filters = {}) => {
    let result = [...orders];
    if (filters.buyerId) result = result.filter(o => o.buyerId === filters.buyerId);
    if (filters.farmerId) {
      const farmerCropIds = crops.filter(c => c.farmerId === filters.farmerId).map(c => c.id);
      result = result.filter(o => farmerCropIds.includes(o.cropId));
    }
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  createOrder: (data) => {
    const order = { id: uuidv4(), ...data, status: 'pending', createdAt: new Date() };
    orders.push(order);
    // Update crop sold count
    const crop = crops.find(c => c.id === data.cropId);
    if (crop) crop.sold = (crop.sold || 0) + data.quantity;
    return order;
  },
  updateOrderStatus: (id, status) => {
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) return null;
    orders[idx].status = status;
    return orders[idx];
  },
};

module.exports = db;
