import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { cropsApi, aiApi } from '../utils/api';
import { CropCard, CROP_EMOJIS } from '../components/CropCard';
import { StatCard, Modal, Field, Toggle, EmptyState, Spinner, Toast, RiskBadge } from '../components/UI';

const CROP_LIST = Object.keys(CROP_EMOJIS);

// ─── FARMER DASHBOARD ─────────────────────────────────────────────────────────
export default function FarmerDashboard() {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [transport, setTransport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [cropsRes, alertsRes, transportRes] = await Promise.all([
        cropsApi.getAll({ farmerId: user.id }),
        aiApi.wasteAlerts(),
        aiApi.transport(),
      ]);
      setCrops(cropsRes.data || []);
      setAlerts(alertsRes.data?.filter(a => a.risk !== 'low') || []);
      setTransport(transportRes.data || []);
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

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Spinner size="lg" />
    </div>
  );

  const totalQty = crops.reduce((s, c) => s + c.quantity, 0);
  const totalSold = crops.reduce((s, c) => s + (c.sold || 0), 0);
  const revenue = crops.reduce((s, c) => s + (c.sold || 0) * c.basePrice, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display text-forest-100">
            Good day, {user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-forest-500 mt-1 text-sm">Here's your farm overview</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Crop</button>
      </div>

      {/* Alerts banner */}
      {alerts.filter(a => a.risk === 'critical' || a.risk === 'high').length > 0 && (
        <div className="waste-alert risk-high rounded-2xl p-4 flex items-start gap-3">
          <span className="text-2xl mt-0.5">⚠️</span>
          <div>
            <p className="font-semibold text-orange-300">
              {alerts.filter(a => ['critical','high'].includes(a.risk)).length} crop(s) at high waste risk!
            </p>
            <p className="text-sm text-orange-400/70 mt-0.5">
              Harvest deadlines approaching with low sales. Review your waste alerts.
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🌱" label="Total Inventory" value={`${totalQty} kg`} color="text-forest-300" />
        <StatCard icon="📦" label="Total Sold" value={`${totalSold} kg`} color="text-blue-300" />
        <StatCard icon="💰" label="Revenue" value={`₹${revenue.toLocaleString()}`} color="text-yellow-300" />
        <StatCard icon="📋" label="Active Listings" value={crops.length} color="text-orange-300" />
      </div>

      {/* Listings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">My Listings</h2>
          <span className="text-xs text-forest-600">{crops.length} crops</span>
        </div>
        {crops.length === 0 ? (
          <EmptyState icon="🌱" title="No listings yet" description="Add your first crop to start selling directly to buyers." action={<button className="btn-primary" onClick={() => setShowAdd(true)}>Add First Crop</button>} />
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {crops.map(c => <CropCard key={c.id} crop={c} farmerView />)}
          </div>
        )}
      </div>

      {/* Add Crop Modal */}
      {showAdd && (
        <AddCropModal
          onClose={() => setShowAdd(false)}
          onSaved={() => { fetchData(); showToast('Crop listed successfully! 🌱'); }}
        />
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── ADD CROP MODAL ───────────────────────────────────────────────────────────
function AddCropModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ cropName: 'Tomato', quantity: '', basePrice: '', harvestDate: '', location: '', transport: false });
  const [aiPrice, setAiPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchAiPrice(form.cropName); }, [form.cropName]);

  async function fetchAiPrice(crop) {
    try {
      const res = await aiApi.predict(crop);
      setAiPrice(res.data);
    } catch { /* ignore */ }
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await cropsApi.create(form);
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <Modal title="Add New Crop Listing" onClose={onClose}>
      {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4 text-sm text-red-300">{error}</div>}

      <form onSubmit={submit} className="space-y-4">
        {/* Crop selector */}
        <Field label="Crop Type">
          <div className="grid grid-cols-4 gap-2 mb-2">
            {CROP_LIST.slice(0, 8).map(c => (
              <button key={c} type="button" onClick={() => set('cropName', c)}
                className={`p-2 rounded-xl text-center text-xs border transition-all ${form.cropName === c ? 'border-forest-500 bg-forest-500/20' : 'border-white/10 hover:border-white/20'}`}>
                <div className="text-2xl">{CROP_EMOJIS[c]}</div>
                <div className="text-forest-400 mt-0.5">{c}</div>
              </button>
            ))}
          </div>
          <select className="input-field" value={form.cropName} onChange={e => set('cropName', e.target.value)}>
            {CROP_LIST.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>

        {/* AI Price hint */}
        {aiPrice && (
          <div className="card-highlight p-3 rounded-xl text-sm flex items-center gap-3">
            <span className="text-2xl">🤖</span>
            <div>
              <p className="text-forest-200 font-medium">AI Suggested: <strong className="text-forest-300">₹{aiPrice.suggestedPrice}/kg</strong></p>
              <p className="text-xs text-forest-500">{aiPrice.season} · {aiPrice.demand} demand · {aiPrice.confidence}% confidence</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="Quantity (kg)">
            <input className="input-field" type="number" min="1" value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="e.g. 200" required />
          </Field>
          <Field label={`Your Price (₹/kg)${aiPrice ? ` — AI: ₹${aiPrice.suggestedPrice}` : ''}`}>
            <input className="input-field" type="number" min="1" value={form.basePrice} onChange={e => set('basePrice', e.target.value)} placeholder={aiPrice?.suggestedPrice || '25'} required />
          </Field>
        </div>

        <Field label="Location">
          <input className="input-field" value={form.location} onChange={e => set('location', e.target.value)} placeholder="City / Village" required />
        </Field>

        <Field label="Expected Harvest Date">
          <input className="input-field" type="date" value={form.harvestDate} onChange={e => set('harvestDate', e.target.value)} required />
        </Field>

        <Toggle label="Enable Transport Pooling 🚛" value={form.transport} onChange={v => set('transport', v)} />

        <div className="flex gap-3 pt-2">
          <button type="button" className="btn-outline flex-1" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={loading}>
            {loading && <Spinner size="sm" />} {loading ? 'Adding...' : 'Add Crop'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
