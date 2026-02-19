import { StatusBadge } from './UI';

const CROP_EMOJIS = {
  Tomato: '🍅', Wheat: '🌾', Rice: '🍚', Potato: '🥔', Onion: '🧅',
  Mango: '🥭', Spinach: '🥬', Corn: '🌽', Carrot: '🥕', Chili: '🌶️',
  Brinjal: '🍆', Cabbage: '🥦', Cauliflower: '🥦', Okra: '🌿', Peas: '🟢',
};

export function CropCard({ crop, onOrder, farmerView }) {
  const emoji = crop.emoji || CROP_EMOJIS[crop.cropName] || '🌿';
  const available = crop.quantity - (crop.sold || 0);
  const soldPct = Math.round(((crop.sold || 0) / crop.quantity) * 100);
  const days = Math.ceil((new Date(crop.harvestDate) - new Date()) / 86400000);
  const isSoldOut = available <= 0;
  const isRisk = days < 7 && soldPct < 60;

  return (
    <div className="card p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-start">
        <span className="text-5xl drop-shadow-lg">{emoji}</span>
        <div className="flex flex-col items-end gap-1.5">
          {isRisk && <span className="badge badge-red animate-pulse">⚠️ Risk</span>}
          {crop.transport && <span className="badge badge-blue text-xs">🚛 Transport</span>}
          <StatusBadge status={isSoldOut ? 'available' : crop.status || 'available'} />
        </div>
      </div>

      {/* Name & farmer */}
      <div>
        <h3 className="text-lg font-display text-forest-100">{crop.cropName}</h3>
        {!farmerView && (
          <p className="text-sm text-forest-500 mt-0.5">👨‍🌾 {crop.farmerName}</p>
        )}
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-forest-500">
        <span>📍 {crop.location}</span>
        <span>⚖️ {available} kg left</span>
        <span>📅 {days > 0 ? `${days}d to harvest` : 'Due now'}</span>
      </div>

      {/* Price */}
      <div className="flex items-end justify-between">
        <div>
          <span className="text-2xl font-bold text-forest-300">₹{crop.basePrice}</span>
          <span className="text-xs text-forest-500">/kg</span>
        </div>
        {crop.aiSuggestedPrice && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            crop.aiSuggestedPrice >= crop.basePrice
              ? 'bg-forest-500/20 text-forest-300'
              : 'bg-red-500/20 text-red-300'
          }`}>
            AI: ₹{crop.aiSuggestedPrice}
          </span>
        )}
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-forest-600 mb-1.5">
          <span>Sold: {crop.sold || 0}/{crop.quantity} kg</span>
          <span>{soldPct}%</span>
        </div>
        <div className="progress-bar">
          <div
            className={`progress-fill ${isRisk ? 'bg-red-500' : 'bg-gradient-to-r from-forest-600 to-forest-400'}`}
            style={{ width: `${soldPct}%` }}
          />
        </div>
      </div>

      {/* Action */}
      {!farmerView && (
        <button
          className="btn-primary w-full text-sm"
          disabled={isSoldOut}
          onClick={() => onOrder(crop)}
        >
          {isSoldOut ? 'Sold Out' : 'Place Order'}
        </button>
      )}
    </div>
  );
}

export { CROP_EMOJIS };
