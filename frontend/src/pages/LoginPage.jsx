import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight, AlertTriangle, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isExpired = new URLSearchParams(location.search).get('expired');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoRole) => {
    if (demoRole === 'admin') {
      setEmail('admin@phishguard.ai');
      setPassword('Admin@123456');
    } else {
      setEmail('analyst@phishguard.ai');
      setPassword('Analyst@123456');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold font-sans text-white">Security Portal Login</h2>
          <p className="text-xs text-slate-400 font-mono">AUTHENTICATE TO ACCESS TELEMETRY VAULT</p>
        </div>

        {isExpired && (
          <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-800 text-amber-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Session expired. Please re-authenticate.</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="cyber-card rounded-2xl p-6 border border-cyan-500/20 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300">CORPORATE EMAIL</label>
            <div className="flex items-center px-3.5 py-2.5 rounded-xl bg-navy-900 border border-slate-700/80 focus-within:border-cyan-400">
              <Mail className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@phishguard.ai"
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300">ACCESS KEY (PASSWORD)</label>
            <div className="flex items-center px-3.5 py-2.5 rounded-xl bg-navy-900 border border-slate-700/80 focus-within:border-cyan-400">
              <Key className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-bold font-mono text-sm rounded-xl shadow-cyber-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>VERIFY & SIGN IN</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Quick Demo Fill Buttons for Presentations */}
          <div className="pt-4 border-t border-slate-800 text-center space-y-2">
            <span className="text-[11px] text-slate-500 font-mono">DEMO PRESETS FOR TESTING</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('analyst')}
                className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-cyan-400 hover:bg-slate-800"
              >
                Analyst Preset
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-rose-400 hover:bg-slate-800"
              >
                Admin Preset
              </button>
            </div>
          </div>
        </form>

        <div className="text-center text-xs text-slate-400 font-mono">
          Don't have an analyst profile?{' '}
          <Link to="/register" className="text-cyan-400 hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
