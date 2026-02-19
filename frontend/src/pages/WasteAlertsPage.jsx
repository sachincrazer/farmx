import { useState, useEffect } from 'react';
import { aiApi, cropsApi } from '../utils/api';
import { RiskBadge, EmptyState, Spinner, Toast } from '../components/UI';
import { CROP_EMOJIS } from '../components/CropCard';

export default function WasteAlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetchAlerts(); }, []);

  async function fetchAlerts() {
    setLoading(true);
    try {
      const res = await aiApi.wasteAlerts();
      setAlerts(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function reducePrice(cropId, currentPrice, pct) {
    try {
      const newPrice = Math.round(currentPrice * (1 - pct / 100));
      await cropsApi.update(cropId, { basePrice: newPrice });
      fetchAlerts();
      setToast({ msg: `Price reduced by ${pct}%!`, type: 'success' });
    } catch (err) {
      setToast({ msg: err.message, type: 'error' });
    }
    setTimeout(() => setToast(null), 3000);
  }

  const RISK_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...alerts].sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk]);
  const urgent = alerts.filter(a => ['critical', 'high'].includes(a.risk));

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display text-forest-100">⚠️ Waste Risk Alerts</h1>
        <p className="text-forest-500 text-sm mt-1">Monitor your crops and take action before losses occur</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['critical','high','medium','low'].map(r => (
          <div key={r} className={`p-4 rounded-2xl text-center border risk-${r}`}>
            <div className="text-2xl font-bold text-forest-100">{alerts.filter(a => a.risk === r).length}</div>
            <div className="text-xs text-forest-400 capitalize mt-0.5">{r} risk</div>
          </div>
        ))}
      </div>

      {/* Total loss warning */}
      {urgent.length > 0 && (
        <div className="risk-high rounded-2xl p-4">
          <p className="font-semibold text-orange-300">
            ⚡ {urgent.length} crop(s) require immediate attention
          </p>
          <p className="text-sm text-orange-400/70 mt-1">
            Estimated potential loss: ₹{alerts.reduce((s, a) => s + a.estimatedLoss, 0).toLocaleString()}
          </p>
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState icon="✅" title="All Clear!" description="No waste risks detected. All your crops are on track!" />
      ) : (
        <div className="flex flex-col gap-4">
          {sorted.map(a => (
            <AlertCard key={a.cropId} alert={a} onReducePrice={reducePrice} />
          ))}
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function AlertCard({ alert: a, onReducePrice }) {
  const emoji = CROP_EMOJIS[a.cropName] || '🌿';
  const soldPct = a.soldPercent;

  return (
    <div className={`risk-${a.risk} rounded-2xl p-5 space-y-4`}>
      {/* Header */}
      <div className="flex items-start gap-4">
        <span className="text-4xl">{emoji}</span>
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 items-center mb-1">
            <h3 className="text-lg font-display">{a.cropName}</h3>
            <RiskBadge risk={a.risk} />
          </div>
          <p className={`text-sm ${a.risk === 'critical' ? 'text-red-300' : a.risk === 'high' ? 'text-orange-300' : 'text-yellow-300'}`}>
            {a.urgency}
          </p>
        </div>
        {a.estimatedLoss > 0 && (
          <div className="text-right">
            <p className="text-xs text-forest-500">Est. Loss</p>
            <p className="text-lg font-bold text-red-300">₹{a.estimatedLoss.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 text-center text-sm">
        <div className="bg-black/20 rounded-xl py-2">
          <div className="font-bold text-forest-200">{a.daysToHarvest}</div>
          <div className="text-xs text-forest-500">Days Left</div>
        </div>
        <div className="bg-black/20 rounded-xl py-2">
          <div className="font-bold text-forest-200">{soldPct}%</div>
          <div className="text-xs text-forest-500">Sold</div>
        </div>
        <div className="bg-black/20 rounded-xl py-2">
          <div className="font-bold text-forest-200">{a.unsold} kg</div>
          <div className="text-xs text-forest-500">Unsold</div>
        </div>
      </div>

      {/* Suggestions */}
      <div>
        <p className="text-xs font-medium text-forest-400 mb-2">💡 Suggested Actions</p>
        <ul className="space-y-1">
          {a.suggestions.map((s, i) => (
            <li key={i} className="text-sm text-forest-300 flex items-start gap-2">
              <span className="text-forest-500 mt-0.5">→</span>{s}
            </li>
          ))}
        </ul>
      </div>

      {/* Action buttons */}
      {['high', 'critical'].includes(a.risk) && (
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            className="text-xs py-1.5 px-4 rounded-xl bg-orange-500/20 text-orange-300 border border-orange-500/30 hover:bg-orange-500/30 transition-colors"
            onClick={() => onReducePrice(a.cropId, a.quantity, 10)}
          >
            📉 Reduce Price 10%
          </button>
          <button
            className="text-xs py-1.5 px-4 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/30 transition-colors"
          >
            🚛 Enable Transport
          </button>
        </div>
      )}
    </div>
  );
}
