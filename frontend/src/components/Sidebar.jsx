import { useAuth } from '../context/AuthContext';

const FARMER_NAV = [
  { id: 'dashboard',  icon: '🏡', label: 'Dashboard' },
  { id: 'mycrops',    icon: '🌱', label: 'My Crops' },
  { id: 'orders',     icon: '📦', label: 'Orders' },
  { id: 'alerts',     icon: '⚠️', label: 'Waste Alerts' },
  { id: 'transport',  icon: '🚛', label: 'Transport Pool' },
  { id: 'pricing',    icon: '🤖', label: 'AI Pricing' },
];

const BUYER_NAV = [
  { id: 'marketplace', icon: '🛒', label: 'Marketplace' },
  { id: 'orders',      icon: '📦', label: 'My Orders' },
  { id: 'transport',   icon: '🚛', label: 'Transport Pool' },
];

const ADMIN_NAV = [
  { id: 'admin',      icon: '⚙️', label: 'Admin Panel' },
  { id: 'marketplace',icon: '🛒', label: 'All Crops' },
  { id: 'orders',     icon: '📦', label: 'All Orders' },
  { id: 'alerts',     icon: '⚠️', label: 'Waste Alerts' },
];

export default function Sidebar({ page, setPage, alertCount = 0 }) {
  const { user, logout } = useAuth();

  const navItems = user?.role === 'farmer' ? FARMER_NAV
    : user?.role === 'admin' ? ADMIN_NAV
    : BUYER_NAV;

  return (
    <aside className="hidden md:flex flex-col w-56 bg-forest-900/50 border-r border-white/5 px-4 py-6 sticky top-0 h-screen flex-shrink-0">
      {/* Logo */}
      <div className="mb-8 px-1">
        <h1 className="text-2xl font-display text-forest-300 tracking-tight">🌾 FarmX</h1>
        <p className="text-xs text-forest-600 mt-0.5 capitalize">{user?.role} Portal</p>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(n => (
          <div
            key={n.id}
            className={`nav-item ${page === n.id ? 'active' : ''}`}
            onClick={() => setPage(n.id)}
          >
            <span>{n.icon}</span>
            <span>{n.label}</span>
            {n.id === 'alerts' && alertCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
                {alertCount}
              </span>
            )}
          </div>
        ))}
      </nav>

      {/* User info */}
      <div className="border-t border-white/5 pt-4 mt-4">
        <div className="px-3 py-2 rounded-xl bg-white/[0.03] mb-2">
          <p className="text-sm font-semibold text-forest-200 truncate">{user?.name}</p>
          <p className="text-xs text-forest-500 capitalize">{user?.role} · {user?.location}</p>
        </div>
        <button
          onClick={logout}
          className="btn-ghost w-full text-left text-forest-500 hover:text-forest-300 text-sm"
        >
          ← Sign Out
        </button>
      </div>
    </aside>
  );
}

export { FARMER_NAV, BUYER_NAV };
