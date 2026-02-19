import { useState, useEffect } from 'react';
import { cropsApi, ordersApi, aiApi } from '../utils/api';
import { CropCard, CROP_EMOJIS } from '../components/CropCard';
import { Modal, Spinner, EmptyState, Toast } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function Marketplace() {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderCrop, setOrderCrop] = useState(null);
  const [toast, setToast] = useState(null);
  const [filters, setFilters] = useState({ cropName: '', location: '', maxPrice: '' });

  useEffect(() => { fetchCrops(); }, [filters]);

  async function fetchCrops() {
    setLoading(true);
    try {
      const res = await cropsApi.getAll(filters);
      setCrops(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function clearFilters() {
    setFilters({ cropName: '', location: '', maxPrice: '' });
  }

  const hasFilters = filters.cropName || filters.location || filters.maxPrice;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display text-forest-100">🛒 Live Marketplace</h1>
        <p className="text-forest-500 text-sm mt-1">Fresh produce directly from farms — no middlemen</p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs text-forest-500 mb-1.5">Crop Type</label>
          <select
            className="input-field"
            value={filters.cropName}
            onChange={e => setFilters(p => ({ ...p, cropName: e.target.value }))}
          >
            <option value="">All Crops</option>
            {Object.keys(CROP_EMOJIS).map(c => (
              <option key={c} value={c}>{CROP_EMOJIS[c]} {c}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs text-forest-500 mb-1.5">Location</label>
          <input
            className="input-field"
            placeholder="City / Village..."
            value={filters.location}
            onChange={e => setFilters(p => ({ ...p, location: e.target.value }))}
          />
        </div>
        <div className="flex-1 min-w-[120px]">
          <label className="block text-xs text-forest-500 mb-1.5">Max Price (₹/kg)</label>
          <input
            className="input-field"
            type="number"
            placeholder="e.g. 50"
            value={filters.maxPrice}
            onChange={e => setFilters(p => ({ ...p, maxPrice: e.target.value }))}
          />
        </div>
        {hasFilters && (
          <button className="btn-ghost text-sm h-[42px]" onClick={clearFilters}>Clear ×</button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
      ) : crops.length === 0 ? (
        <EmptyState icon="🔍" title="No crops found" description="Try adjusting your filters or check back later." />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-forest-500">{crops.length} listings available</p>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {crops.map(c => (
              <CropCard key={c.id} crop={c} onOrder={() => setOrderCrop(c)} />
            ))}
          </div>
        </>
      )}

      {/* Order Modal */}
      {orderCrop && (
        <OrderModal
          crop={orderCrop}
          onClose={() => setOrderCrop(null)}
          onOrdered={() => {
            fetchCrops();
            showToast('Order placed! The farmer will be notified. 📦');
          }}
        />
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── ORDER MODAL ──────────────────────────────────────────────────────────────
function OrderModal({ crop, onClose, onOrdered }) {
  const [qty, setQty] = useState(10);
  const [transport, setTransport] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const available = crop.quantity - (crop.sold || 0);

  async function confirm() {
    if (qty < 1 || qty > available) {
      setError(`Enter a quantity between 1 and ${available}`);
      return;
    }
    setLoading(true); setError('');
    try {
      await ordersApi.create({ cropId: crop.id, quantity: Number(qty), transportShared: transport });
      onOrdered();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const emoji = crop.emoji || '🌿';

  return (
    <Modal title={`Order ${crop.cropName} ${emoji}`} onClose={onClose}>
      <div className="space-y-5">
        {/* Crop info */}
        <div className="card p-4 flex items-center gap-4">
          <span className="text-4xl">{emoji}</span>
          <div>
            <p className="font-semibold text-forest-200">{crop.farmerName}</p>
            <p className="text-sm text-forest-500">📍 {crop.location} · {available} kg available</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xl font-bold text-forest-300">₹{crop.basePrice}</p>
            <p className="text-xs text-forest-500">/kg</p>
          </div>
        </div>

        {error && <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2">{error}</p>}

        {/* Quantity */}
        <div>
          <label className="block text-xs text-forest-400 mb-1.5">
            Quantity (kg) — max {available} kg
          </label>
          <input
            className="input-field"
            type="number"
            min={1}
            max={available}
            value={qty}
            onChange={e => setQty(Math.min(Number(e.target.value), available))}
          />
        </div>

        {/* Transport option */}
        <div className="flex items-center justify-between p-3 card rounded-xl">
          <div>
            <p className="text-sm font-medium">🚛 Join Transport Pool</p>
            <p className="text-xs text-forest-500 mt-0.5">Share delivery cost with other buyers</p>
          </div>
          <button
            type="button"
            className={`toggle ${transport ? 'on' : 'off'}`}
            onClick={() => setTransport(p => !p)}
          />
        </div>

        {/* Total */}
        <div className="card-highlight p-4 rounded-xl flex justify-between items-center">
          <span className="text-sm text-forest-300">Total Amount</span>
          <span className="text-2xl font-bold text-forest-200">₹{(qty * crop.basePrice).toLocaleString()}</span>
        </div>

        <div className="flex gap-3">
          <button className="btn-outline flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1 flex items-center justify-center gap-2" onClick={confirm} disabled={loading}>
            {loading && <Spinner size="sm" />}
            {loading ? 'Placing...' : 'Confirm Order'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
