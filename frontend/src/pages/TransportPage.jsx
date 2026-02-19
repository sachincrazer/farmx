import { useState, useEffect } from 'react';
import { aiApi } from '../utils/api';
import { EmptyState, Spinner, StatCard } from '../components/UI';

export default function TransportPage() {
  const [groups, setGroups] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiApi.transport()
      .then(res => { setGroups(res.data || []); setSummary(res.summary); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display text-forest-100">🚛 Transport Pooling</h1>
        <p className="text-forest-500 text-sm mt-1">Share delivery routes with nearby farmers and split costs</p>
      </div>

      {/* Stats */}
      {summary && (
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon="🗺️" label="Active Groups" value={summary.totalGroups} />
          <StatCard icon="📦" label="Total Items" value={summary.totalItems} />
          <StatCard icon="💰" label="Total Savings" value={`₹${summary.totalSavings}`} color="text-yellow-300" />
        </div>
      )}

      {/* How it works */}
      <div className="card-highlight p-5 rounded-2xl">
        <h3 className="font-display text-forest-200 mb-3">🧮 How Transport Pooling Works</h3>
        <p className="text-sm text-forest-400 leading-relaxed">
          Farmers in the same area are automatically grouped for delivery. A shared truck covers all pickups, 
          and the base delivery cost of <strong className="text-forest-300">₹800</strong> is split equally among all participants. 
          The more farmers that join, the lower your individual cost — with savings up to <strong className="text-forest-300">75%</strong>!
        </p>
        <div className="grid grid-cols-3 gap-4 mt-4 text-center text-xs text-forest-500">
          <div className="bg-black/20 rounded-xl p-3">
            <div className="text-lg font-bold text-forest-200 mb-0.5">1 farmer</div>
            <div>₹800 cost</div>
          </div>
          <div className="bg-black/20 rounded-xl p-3">
            <div className="text-lg font-bold text-forest-200 mb-0.5">2 farmers</div>
            <div>₹400 each (50% off)</div>
          </div>
          <div className="bg-black/20 rounded-xl p-3">
            <div className="text-lg font-bold text-forest-200 mb-0.5">4 farmers</div>
            <div>₹200 each (75% off)</div>
          </div>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState icon="🚛" title="No transport groups yet" description="Enable transport pooling on your crop listings to join a group!" />
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {groups.map(g => <TransportCard key={g.location} group={g} />)}
        </div>
      )}
    </div>
  );
}

function TransportCard({ group: g }) {
  return (
    <div className="bg-gradient-to-br from-blue-500/10 to-blue-400/5 border border-blue-500/25 rounded-2xl p-5 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-display text-lg text-forest-100">📍 {g.location}</h3>
          <p className="text-sm text-forest-500">{g.memberCount} member{g.memberCount > 1 ? 's' : ''} pooling</p>
        </div>
        {g.savingsPercent > 0 && (
          <span className="badge badge-green">💰 {g.savingsPercent}% saved</span>
        )}
      </div>

      {/* Numbers */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-black/20 rounded-xl p-3 text-center">
          <div className="text-xl font-bold text-blue-300">₹{g.costPerMember}</div>
          <div className="text-xs text-forest-500 mt-0.5">per member</div>
        </div>
        <div className="bg-black/20 rounded-xl p-3 text-center">
          <div className="text-xl font-bold text-forest-300">{g.totalQuantity} kg</div>
          <div className="text-xs text-forest-500 mt-0.5">total load</div>
        </div>
      </div>

      {/* Recommendation */}
      <p className="text-xs text-forest-400 italic">{g.recommendation}</p>

      {/* Members */}
      <div>
        <p className="text-xs text-forest-500 mb-2">Members:</p>
        <div className="flex flex-wrap gap-1.5">
          {g.members.map(m => (
            <span key={m.id} className="badge badge-blue text-xs">{m.name}</span>
          ))}
        </div>
      </div>

      <button className="btn-primary w-full text-sm">Join This Pool</button>
    </div>
  );
}
