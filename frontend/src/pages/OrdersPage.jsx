import { useState, useEffect } from 'react';
import { ordersApi } from '../utils/api';
import { StatusBadge, EmptyState, Spinner, Toast } from '../components/UI';
import { CROP_EMOJIS } from '../components/CropCard';
import { useAuth } from '../context/AuthContext';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetchOrders(); }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await ordersApi.getAll();
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      await ordersApi.updateStatus(id, status);
      fetchOrders();
      setToast({ msg: `Order status updated to "${status}"`, type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setToast({ msg: err.message, type: 'error' });
    }
  }

  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const isFarmer = user?.role === 'farmer';
  const label = isFarmer ? 'Incoming Orders' : 'My Orders';

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-display text-forest-100">📦 {label}</h1>
          <p className="text-forest-500 text-sm mt-1">{orders.length} orders total</p>
        </div>
        {orders.length > 0 && (
          <div className="text-right">
            <p className="text-xs text-forest-500">{isFarmer ? 'Total Revenue' : 'Total Spent'}</p>
            <p className="text-2xl font-bold text-forest-300">₹{totalRevenue.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* Summary cards */}
      {orders.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['pending','confirmed','dispatched','delivered'].map(s => {
            const count = orders.filter(o => o.status === s).length;
            return (
              <div key={s} className="card p-4 text-center">
                <div className="text-xl font-bold text-forest-200">{count}</div>
                <div className="text-xs text-forest-500 mt-0.5 capitalize">{s}</div>
              </div>
            );
          })}
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          description={isFarmer ? "Your listed crops will attract buyers soon!" : "Browse the marketplace to place your first order."}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map(o => (
            <OrderRow key={o.id} order={o} isFarmer={isFarmer} onUpdateStatus={updateStatus} />
          ))}
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function OrderRow({ order: o, isFarmer, onUpdateStatus }) {
  const emoji = o.emoji || CROP_EMOJIS[o.cropName] || '🌿';
  const [expanded, setExpanded] = useState(false);

  const NEXT_STATUS = { pending: 'confirmed', confirmed: 'dispatched', dispatched: 'delivered' };
  const next = NEXT_STATUS[o.status];

  return (
    <div className="card p-5">
      <div className="flex flex-wrap justify-between items-start gap-4">
        {/* Left */}
        <div className="flex gap-3 items-start">
          <span className="text-3xl">{emoji}</span>
          <div>
            <div className="flex flex-wrap gap-2 items-center mb-1">
              <span className="font-semibold text-forest-100">{o.cropName}</span>
              <StatusBadge status={o.status} />
              {o.transportShared && <span className="badge badge-blue text-xs">🚛 Pooled</span>}
            </div>
            <p className="text-sm text-forest-500">
              {isFarmer ? `Buyer: ${o.buyerName}` : `Farmer: ${o.farmerName}`} · {o.farmerLocation}
            </p>
            <p className="text-xs text-forest-600 mt-0.5">
              {o.quantity} kg · ₹{o.pricePerKg}/kg · {new Date(o.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xl font-bold text-forest-300">₹{o.total?.toLocaleString()}</div>
          </div>
          {isFarmer && next && (
            <button
              className="btn-primary text-xs py-1.5 px-3"
              onClick={() => onUpdateStatus(o.id, next)}
            >
              Mark {next} →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
