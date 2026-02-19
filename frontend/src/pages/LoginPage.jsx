import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/UI';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState(searchParams.get('password') || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/app'); }, [user, navigate]);

  // Auto-login if params provided
  useEffect(() => {
    if (searchParams.get('email') && searchParams.get('password')) {
      handleLogin(searchParams.get('email'), searchParams.get('password'));
    }
  }, []);

  async function handleLogin(e_or_email, pw) {
    if (typeof e_or_email !== 'string') e_or_email.preventDefault();
    const em = typeof e_or_email === 'string' ? e_or_email : email;
    const p = pw || password;
    setError(''); setLoading(true);
    try {
      await login(em, p);
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  const PRESETS = [
    { label: '👨‍🌾 Farmer', email: 'ravi@farm.com', password: 'password123' },
    { label: '🛒 Buyer', email: 'priya@buyer.com', password: 'password123' },
    { label: '🍽️ Restaurant', email: 'green@resto.com', password: 'password123' },
    { label: '⚙️ Admin', email: 'admin@farmx.com', password: 'admin123' },
  ];

  return (
    <div className="min-h-screen bg-forest-950 flex items-center justify-center p-6">
      <div className="grain" />
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <button onClick={() => navigate('/')} className="text-4xl mb-4 block mx-auto hover:scale-110 transition-transform">🌾</button>
          <h1 className="text-3xl font-display text-forest-200">Welcome to FarmX</h1>
          <p className="text-forest-500 text-sm mt-2">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="card-highlight p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-5 text-sm text-red-300">
              ❌ {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-forest-400 mb-1.5">Email</label>
              <input
                className="input-field"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-forest-400 mb-1.5">Password</label>
              <input
                className="input-field"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full py-3 flex items-center justify-center gap-2" disabled={loading}>
              {loading ? <Spinner size="sm" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick presets */}
          <div className="mt-6 pt-5 border-t border-white/5">
            <p className="text-xs text-forest-500 mb-3 text-center">Quick demo login</p>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map(p => (
                <button
                  key={p.label}
                  className="btn-ghost text-xs py-2 text-forest-400 border border-white/5 rounded-lg"
                  onClick={() => { setEmail(p.email); setPassword(p.password); handleLogin(p.email, p.password); }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center mt-6 text-forest-600 text-xs">
          New here? <button onClick={() => navigate('/')} className="text-forest-400 hover:text-forest-200 underline">Learn about FarmX</button>
        </p>
      </div>
    </div>
  );
}
