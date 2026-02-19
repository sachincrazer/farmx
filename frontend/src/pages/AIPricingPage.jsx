import { useState, useEffect } from 'react';
import { aiApi } from '../utils/api';
import { CROP_EMOJIS } from '../components/CropCard';
import { Spinner } from '../components/UI';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CROP_LIST = Object.keys(CROP_EMOJIS);

export default function AIPricingPage() {
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [prediction, setPrediction] = useState(null);
  const [allPredictions, setAllPredictions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchPrediction(); }, [selectedCrop, month]);
  useEffect(() => { fetchAll(); }, [month]);

  async function fetchPrediction() {
    setLoading(true);
    try {
      const res = await aiApi.predict(selectedCrop, month);
      setPrediction(res.data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }

  async function fetchAll() {
    try {
      const res = await aiApi.predictAll(month);
      setAllPredictions(res.data || []);
    } catch { /* ignore */ }
  }

  const maxPrice = allPredictions.length ? Math.max(...allPredictions.map(p => p.suggestedPrice)) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display text-forest-100">🤖 AI Price Prediction</h1>
        <p className="text-forest-500 text-sm mt-1">Seasonal demand analysis to help you price competitively</p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-3">
        <select className="input-field max-w-xs" value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)}>
          {CROP_LIST.map(c => <option key={c} value={c}>{CROP_EMOJIS[c]} {c}</option>)}
        </select>
        <select className="input-field max-w-[160px]" value={month} onChange={e => setMonth(Number(e.target.value))}>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
      </div>

      {/* Main prediction card */}
      {loading ? (
        <div className="flex justify-center py-10"><Spinner size="lg" /></div>
      ) : prediction && (
        <div className="card-highlight p-8 rounded-2xl text-center">
          <div className="text-6xl mb-4">{CROP_EMOJIS[selectedCrop]}</div>
          <p className="text-forest-400 text-sm mb-2">Suggested Price for {selectedCrop} in {MONTHS[month-1]}</p>
          <div className="text-5xl font-bold text-forest-200 font-display mb-1">
            ₹{prediction.suggestedPrice}
            <span className="text-lg text-forest-500 font-sans font-normal">/kg</span>
          </div>
          <div className="text-xs text-forest-500 mb-6">
            Range: ₹{prediction.priceRange.min} – ₹{prediction.priceRange.max}
          </div>

          {/* Meta badges */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <span className="badge badge-green">📅 {prediction.season}</span>
            <span className={`badge ${prediction.demand === 'Low' ? 'badge-red' : prediction.demand === 'Very High' ? 'badge-green' : 'badge-yellow'}`}>
              📈 {prediction.demand} Demand
            </span>
            <span className="badge badge-blue">🎯 {prediction.confidence}% Confidence</span>
          </div>

          <p className="text-sm text-forest-400 max-w-md mx-auto leading-relaxed italic">
            "{prediction.reasoning}"
          </p>
        </div>
      )}

      {/* Monthly trend chart */}
      {prediction && (
        <div className="card p-5">
          <h3 className="font-display text-forest-200 mb-4">Seasonal Trend — {selectedCrop}</h3>
          <div className="flex gap-1.5 items-end" style={{ height: 120 }}>
            {MONTHS.map((m, i) => {
              // Estimate bar height based on seasonal factor (simplified)
              const factors = [1.10,1.05,0.92,1.18,1.22,0.88,0.84,0.90,1.00,1.08,1.15,1.20];
              const price = Math.round(prediction.basePrice * factors[i]);
              const h = Math.round((price / (prediction.basePrice * 1.25)) * 100);
              const active = i + 1 === month;
              return (
                <div key={m} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-t transition-all duration-300 cursor-pointer ${active ? 'bg-forest-400' : 'bg-forest-700/60 hover:bg-forest-600/60'}`}
                    style={{ height: `${h}%` }}
                    title={`₹${price}`}
                  />
                  <span className={`text-[9px] ${active ? 'text-forest-300' : 'text-forest-600'}`}>{m.slice(0,1)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* All crop prices */}
      {allPredictions.length > 0 && (
        <div>
          <h3 className="section-title mb-4">All Crops — {MONTHS[month-1]} Prices</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {allPredictions.map(p => (
              <div
                key={p.cropName}
                className={`card p-4 text-center cursor-pointer transition-all ${selectedCrop === p.cropName ? 'border-forest-500/50 bg-forest-500/10' : ''}`}
                onClick={() => setSelectedCrop(p.cropName)}
              >
                <div className="text-3xl mb-1">{CROP_EMOJIS[p.cropName] || '🌿'}</div>
                <div className="text-xs text-forest-400">{p.cropName}</div>
                <div className="text-base font-bold text-forest-300 mt-1">₹{p.suggestedPrice}</div>
                <div className="text-xs text-forest-600 mt-0.5">{p.confidence}%</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
