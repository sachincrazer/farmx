/**
 * api.js — Centralized API client for FarmX frontend
 */

const BASE = '/api';

function getToken() {
  return localStorage.getItem('farmx_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({ success: false, message: 'Invalid server response' }));

  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

// Auth
export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request('/auth/me'),
};

// Crops
export const cropsApi = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    return request(`/crops${params ? '?' + params : ''}`);
  },
  getById: (id) => request(`/crops/${id}`),
  create: (data) => request('/crops', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/crops/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Orders
export const ordersApi = {
  getAll: () => request('/orders'),
  create: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
};

// AI
export const aiApi = {
  predict: (cropName, month, demand) => {
    const params = new URLSearchParams({ cropName, ...(month && { month }), ...(demand && { demand }) });
    return request(`/price-predict?${params}`);
  },
  predictAll: (month) => request(`/price-predict/all${month ? `?month=${month}` : ''}`),
  transport: () => request('/transport-optimize'),
  wasteAlerts: () => request('/waste-alert'),
};
