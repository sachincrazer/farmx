import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const FEATURES = [
  { icon: '🔗', title: 'Direct Trade', desc: 'Farmers sell directly to buyers — no middlemen, higher profits' },
  { icon: '🤖', title: 'AI Pricing', desc: 'Seasonal demand analysis suggests the optimal price for your crops' },
  { icon: '🚛', title: 'Transport Pool', desc: 'Group nearby deliveries to slash logistics costs by up to 75%' },
  { icon: '♻️', title: 'Waste Reduction', desc: 'Smart alerts help sell crops before the harvest deadline' },
];

const STATS = [
  { value: '12,000+', label: 'Farmers' },
  { value: '₹2.4Cr', label: 'Trade Volume' },
  { value: '68%', label: 'Avg Profit Increase' },
  { value: '40%', label: 'Waste Reduced' },
];

const DEMO_ACCOUNTS = [
  { role: 'Farmer', email: 'ravi@farm.com', pass: 'password123', emoji: '👨‍🌾' },
  { role: 'Buyer', email: 'priya@buyer.com', pass: 'password123', emoji: '🛍️' },
  { role: 'Restaurant', email: 'green@resto.com', pass: 'password123', emoji: '🍽️' },
  { role: 'Admin', email: 'admin@farmx.com', pass: 'admin123', emoji: '⚙️' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/app');
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-forest-950 text-forest-50 overflow-x-hidden">
      <div className="grain" />

      {/* Hero */}
      <section
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 py-24"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(74,140,64,0.12) 0%, transparent 70%)',
        }}
      >
        {/* Decorative circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-forest-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-forest-400/5 rounded-full blur-3xl pointer-events-none" />

        <div className="animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
          <span className="badge badge-green mb-6 px-4 py-1 text-sm">🌱 AI-Powered Agriculture</span>
          <h1 className="text-5xl md:text-7xl font-display leading-tight mb-6 bg-gradient-to-b from-forest-100 to-forest-400 bg-clip-text text-transparent">
            FarmX
          </h1>
          <p className="text-xl md:text-2xl text-forest-300 font-light max-w-xl mx-auto mb-4">
            Smart Farming. Direct Trading.
          </p>
          <p className="text-base text-forest-500 max-w-lg mx-auto mb-12 leading-relaxed">
            Connect directly with buyers and restaurants, eliminate middlemen, and grow your profits with AI-powered pricing and logistics.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button className="btn-primary px-8 py-3 text-base" onClick={() => navigate('/login?role=farmer')}>
              👨‍🌾 Farmer Login
            </button>
            <button className="btn-outline px-8 py-3 text-base" onClick={() => navigate('/login?role=buyer')}>
              🛒 Buyer Login
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-white/5 bg-forest-900/30">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map((s, i) => (
            <div key={s.label} className="animate-fade-up opacity-0" style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'forwards' }}>
              <div className="text-3xl md:text-4xl font-bold text-forest-300 font-display">{s.value}</div>
              <div className="text-sm text-forest-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display text-center text-forest-100 mb-4">
            Why FarmX?
          </h2>
          <p className="text-center text-forest-500 mb-16">The complete platform for modern agricultural trade</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="card p-6 animate-fade-up opacity-0" style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'forwards' }}>
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-display text-forest-200 mb-2">{f.title}</h3>
                <p className="text-sm text-forest-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo accounts */}
      <section className="py-16 px-6 bg-forest-900/30 border-t border-white/5">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-display text-forest-100 mb-2">Try a Demo Account</h2>
          <p className="text-forest-500 text-sm mb-8">Click any role to log in instantly</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DEMO_ACCOUNTS.map(a => (
              <button
                key={a.role}
                className="card p-4 text-center hover:border-forest-500/50 transition-all"
                onClick={() => navigate(`/login?email=${encodeURIComponent(a.email)}&password=${a.pass}`)}
              >
                <div className="text-3xl mb-2">{a.emoji}</div>
                <div className="text-sm font-semibold text-forest-200">{a.role}</div>
                <div className="text-xs text-forest-600 mt-0.5">{a.email}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <p className="text-forest-600 text-sm">🌾 FarmX — Empowering India's Farmers · Built with ❤️</p>
      </footer>
    </div>
  );
}
