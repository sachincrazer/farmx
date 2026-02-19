import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { aiApi } from '../utils/api';
import { Spinner } from '../components/UI';

// Pages
import FarmerDashboard from './FarmerDashboard';
import Marketplace from './Marketplace';
import OrdersPage from './OrdersPage';
import WasteAlertsPage from './WasteAlertsPage';
import TransportPage from './TransportPage';
import AIPricingPage from './AIPricingPage';

const MOBILE_NAV = {
  farmer: [
    { id: 'dashboard',  icon: '🏡', label: 'Home' },
    { id: 'mycrops',    icon: '🌱', label: 'Crops' },
    { id: 'orders',     icon: '📦', label: 'Orders' },
    { id: 'alerts',     icon: '⚠️', label: 'Alerts' },
  ],
  buyer: [
    { id: 'marketplace', icon: '🛒', label: 'Market' },
    { id: 'orders',      icon: '📦', label: 'Orders' },
    { id: 'transport',   icon: '🚛', label: 'Transport' },
  ],
  restaurant: [
    { id: 'marketplace', icon: '🛒', label: 'Market' },
    { id: 'orders',      icon: '📦', label: 'Orders' },
    { id: 'transport',   icon: '🚛', label: 'Transport' },
  ],
};

export default function AppShell() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [page, setPage] = useState(null);
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      // Set default page
      setPage(user.role === 'farmer' ? 'dashboard' : user.role === 'admin' ? 'admin' : 'marketplace');
      // Fetch alert count
      if (user.role === 'farmer') {
        aiApi.wasteAlerts()
          .then(res => setAlertCount((res.data || []).filter(a => ['critical','high'].includes(a.risk)).length))
          .catch(() => {});
      }
    }
  }, [user]);

  if (loading || !user || !page) {
    return (
      <div className="min-h-screen bg-forest-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const mobileNav = MOBILE_NAV[user.role] || MOBILE_NAV.buyer;

  function renderPage() {
    switch (page) {
      case 'dashboard':   return <FarmerDashboard />;
      case 'mycrops':     return <FarmerDashboard />;
      case 'marketplace': return <Marketplace />;
      case 'orders':      return <OrdersPage />;
      case 'alerts':      return <WasteAlertsPage />;
      case 'transport':   return <TransportPage />;
      case 'pricing':     return <AIPricingPage />;
      case 'admin':       return <AdminPanel />;
      default:            return <Marketplace />;
    }
  }

  return (
    <div className="min-h-screen bg-forest-950 flex">
      <div className="grain" />

      {/* Sidebar */}
      <Sidebar page={page} setPage={setPage} alertCount={alertCount} />

      {/* Main content */}
      <main className="flex-1 min-w-0 px-4 md:px-8 py-6 pb-24 md:pb-6 overflow-auto">
        {renderPage()}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-forest-900/95 backdrop-blur border-t border-white/5 z-40">
        <div className="flex">
          {mobileNav.map(n => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-xs transition-colors ${
                page === n.id ? 'text-forest-300' : 'text-forest-600'
              }`}
            >
              <span className="text-xl">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

// Simple admin panel
function AdminPanel() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-display text-forest-100">⚙️ Admin Panel</h1>
      <div className="grid md:grid-cols-3 gap-5">
        {[
          { icon: '👥', label: 'Total Users', value: '8', sub: '3 farmers · 2 buyers · 1 restaurant' },
          { icon: '🌱', label: 'Active Listings', value: '8', sub: '2,100 kg total inventory' },
          { icon: '📦', label: 'Total Orders', value: '3', sub: '₹6,960 trade volume' },
        ].map(s => (
          <div key={s.label} className="card p-5 text-center">
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-3xl font-bold text-forest-200">{s.value}</div>
            <div className="text-sm text-forest-400 mt-1">{s.label}</div>
            <div className="text-xs text-forest-600 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <h3 className="font-display text-forest-200 mb-4">System Status</h3>
        <div className="space-y-3">
          {[
            { label: 'API Server', status: 'Online', color: 'text-forest-300' },
            { label: 'AI Engine', status: 'Active', color: 'text-forest-300' },
            { label: 'Database', status: 'Mock DB (dev)', color: 'text-yellow-300' },
            { label: 'Transport Optimizer', status: 'Running', color: 'text-forest-300' },
          ].map(s => (
            <div key={s.label} className="flex justify-between text-sm">
              <span className="text-forest-400">{s.label}</span>
              <span className={`${s.color} font-medium`}>● {s.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
