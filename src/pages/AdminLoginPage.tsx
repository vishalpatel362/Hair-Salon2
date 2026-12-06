import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { salonApi } from '../lib/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@diginestsalon.demo');
  const [password, setPassword] = useState('SalonAdmin2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Admin Sign In — DigiNest Salon Showcase';
    salonApi
      .me()
      .then(() => navigate('/admin', { replace: true }))
      .catch(() => undefined);
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await salonApi.login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121112] text-stone-100 flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Showcase Hub</span>
        </Link>

        <div className="p-7 rounded-2xl bg-[#1A191A] border border-white/10 shadow-2xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-stone-800 border border-white/10">
              <Lock className="w-5 h-5 text-[#D4B47C]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-luxe-serif text-2xl font-semibold text-white">
                Salon Admin Portal
              </h1>
              <p className="text-xs text-stone-400">
                Sign in to manage services, bookings, staff, and studio settings
              </p>
            </div>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111011] border border-white/15 text-sm text-white focus:outline-none focus:border-[#D4B47C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111011] border border-white/15 text-sm text-white focus:outline-none focus:border-[#D4B47C]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#D4B47C] hover:bg-[#C4A165] text-stone-950 font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="p-3.5 rounded-xl bg-[#111011] border border-white/10 text-[11px] text-stone-400 space-y-1">
            <div className="font-semibold text-stone-300">Demo Administrator Credentials</div>
            <div>Email: admin@diginestsalon.demo</div>
            <div>Password: SalonAdmin2026!</div>
          </div>
        </div>
      </div>
    </div>
  );
};
