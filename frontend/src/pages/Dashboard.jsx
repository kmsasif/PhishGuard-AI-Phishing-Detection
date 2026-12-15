import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ShieldAlert, ShieldCheck, AlertTriangle, Activity, ArrowUpRight, Search, Clock, FileDown, Layers } from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total_scans: 0,
    legitimate_count: 0,
    suspicious_count: 0,
    phishing_count: 0,
  });
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, scansRes] = await Promise.all([
          api.get('/dashboard/stats').catch(() => ({ data: { total_scans: 0, legitimate_count: 0, suspicious_count: 0, phishing_count: 0 } })),
          api.get('/dashboard/recent-scans').catch(() => ({ data: [] }))
        ]);
        setStats(statsRes.data);
        setRecentScans(scansRes.data);
      } catch (err) {
        console.error('Error fetching dashboard telemetry:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const pieData = [
    { name: 'Legitimate', value: stats.legitimate_count, color: '#10b981' },
    { name: 'Suspicious', value: stats.suspicious_count, color: '#f59e0b' },
    { name: 'Phishing', value: stats.phishing_count, color: '#f43f5e' },
  ].filter(d => d.value > 0);

  // Fallback demo distribution if zero scans yet
  const chartData = pieData.length > 0 ? pieData : [
    { name: 'Legitimate', value: 1, color: '#10b981' },
    { name: 'Suspicious', value: 0, color: '#f59e0b' },
    { name: 'Phishing', value: 0, color: '#f43f5e' },
  ];

  const getBadge = (prediction) => {
    switch (prediction) {
      case 'LEGITIMATE':
        return <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30">LEGITIMATE</span>;
      case 'SUSPICIOUS':
        return <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold text-amber-400 bg-amber-950/60 border border-amber-500/30">SUSPICIOUS</span>;
      case 'PHISHING':
        return <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold text-rose-400 bg-rose-950/60 border border-rose-500/30">PHISHING</span>;
      default:
        return <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold text-slate-400 bg-slate-900 border border-slate-700">UNKNOWN</span>;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            ACTIVE SESSION: {user?.name?.toUpperCase()}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white">Security Command Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/scan"
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-bold font-mono text-xs rounded-xl shadow-cyber-sm transition-all flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>NEW URL SCAN</span>
          </Link>
          <Link
            to="/history"
            className="px-4 py-2 cyber-card hover:border-cyan-500/40 text-slate-300 font-mono text-xs rounded-xl transition-all flex items-center gap-2"
          >
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>HISTORY</span>
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl cyber-card border border-cyan-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">TOTAL INSPECTED</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-white">{stats.total_scans}</div>
          <div className="text-[11px] text-slate-500 font-mono">Submitted URLs processed</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card border border-rose-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">PHISHING BLOCKED</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-rose-400">{stats.phishing_count}</div>
          <div className="text-[11px] text-slate-500 font-mono">High threat index detected</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card border border-amber-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">SUSPICIOUS ANOMALIES</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-amber-400">{stats.suspicious_count}</div>
          <div className="text-[11px] text-slate-500 font-mono">Elevated caution advised</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card border border-emerald-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">LEGITIMATE SITES</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-400">{stats.legitimate_count}</div>
          <div className="text-[11px] text-slate-500 font-mono">Normal lexical profile</div>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Classification Donut */}
        <div className="p-6 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono uppercase text-slate-200 tracking-wider">Classification Share</h3>
            <span className="text-[11px] text-cyan-400 font-mono">Telemetry</span>
          </div>
          <div className="h-60 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0f1d', borderColor: '#0891b2', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-around text-xs font-mono">
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Legitimate</div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Suspicious</div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Phishing</div>
          </div>
        </div>

        {/* Security Overview Card */}
        <div className="lg:col-span-2 p-6 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono uppercase text-slate-200 tracking-wider">Detection Engine Status</h3>
            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 text-xs font-mono">OPERATIONAL</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400">CURRENT CLASSIFIER</span>
              <div className="text-base font-bold font-mono text-cyan-300">Random Forest (100 Trees)</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Trained on Kaggle/UCI balanced corpus with stratified k-fold validation.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400">FEATURE DIMENSION</span>
              <div className="text-base font-bold font-mono text-cyan-300">15 Structural Signals</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Evaluates subdomain depth, IP embedding, suspicious tokens, entropy & special character ratios.
              </p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/80 border border-cyan-900/30 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Zero Socket Connection Policy (SSRF Shield)</span>
            <span className="text-cyan-400 font-semibold">Active</span>
          </div>
        </div>
      </div>

      {/* Recent Scans Table */}
      <div className="p-6 rounded-2xl cyber-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-mono uppercase text-slate-200 tracking-wider">Recent Scan Activity</h3>
            <p className="text-xs text-slate-400">Latest URLs analyzed by your account</p>
          </div>
          <Link to="/history" className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1">
            <span>View All</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4">TARGET URL</th>
                <th className="py-3 px-4">VERDICT</th>
                <th className="py-3 px-4">CONFIDENCE</th>
                <th className="py-3 px-4">RISK LEVEL</th>
                <th className="py-3 px-4">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {recentScans.length > 0 ? (
                recentScans.map((scan) => (
                  <tr key={scan._id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4 text-cyan-300 font-mono max-w-xs truncate">{scan.submitted_url}</td>
                    <td className="py-3 px-4">{getBadge(scan.prediction)}</td>
                    <td className="py-3 px-4 font-bold text-white">{(scan.confidence * 100).toFixed(1)}%</td>
                    <td className="py-3 px-4">
                      <span className={
                        scan.risk_level === 'HIGH' ? 'text-rose-400 font-bold' :
                        scan.risk_level === 'MODERATE' ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'
                      }>
                        {scan.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{new Date(scan.created_at).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-500 font-mono">
                    No scan activity recorded yet. Click "NEW URL SCAN" above to inspect a link.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
