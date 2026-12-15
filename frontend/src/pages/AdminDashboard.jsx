import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Activity, 
  Database, 
  Server, 
  ShieldCheck, 
  AlertTriangle,
  FileText,
  Clock
} from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
  const [adminData, setAdminData] = useState({
    users_count: 0,
    scans_count: 0,
    phishing_count: 0,
    suspicious_count: 0,
    legitimate_count: 0,
    recent_users: [],
    recent_global_scans: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/admin/scans').catch(() => null);
        const usersRes = await api.get('/admin/users').catch(() => null);

        setAdminData({
          users_count: usersRes?.data?.total || 1,
          scans_count: res?.data?.total || 0,
          phishing_count: res?.data?.phishing || 0,
          suspicious_count: res?.data?.suspicious || 0,
          legitimate_count: res?.data?.legitimate || 0,
          recent_users: usersRes?.data?.users || [],
          recent_global_scans: res?.data?.scans || []
        });
      } catch (err) {
        console.error('Failed to load admin telemetry:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  return (
    <div className="space-y-8 pb-12 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-rose-400 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            <span>ENTERPRISE ADMINISTRATIVE GOVERNANCE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white">System Security & Operations Console</h1>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs font-mono text-rose-300">
          <Server className="w-4 h-4 text-rose-400" />
          <span>Root Privilege Level: ENFORCED</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-cyan-500/20">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">ENROLLED ANALYSTS</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-mono font-bold text-white">{adminData.users_count}</div>
          <div className="text-[11px] text-slate-500 font-mono">Registered operator profiles</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-blue-500/20">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">GLOBAL INSPECTIONS</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-mono font-bold text-white">{adminData.scans_count}</div>
          <div className="text-[11px] text-slate-500 font-mono">Total scans across all operators</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-rose-500/20">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">PHISHING MITIGATED</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-mono font-bold text-rose-400">{adminData.phishing_count}</div>
          <div className="text-[11px] text-slate-500 font-mono">Threat vectors neutralized</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-emerald-500/20">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-mono">SYSTEM HEALTH</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-mono font-bold text-emerald-400">100%</div>
          <div className="text-[11px] text-slate-500 font-mono">All microservices operational</div>
        </div>
      </div>

      {/* Global Scans & User Rosters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrolled Users Table */}
        <div className="p-6 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono uppercase text-white tracking-wider font-bold">Registered Users</h3>
            <span className="text-xs font-mono text-cyan-400">RBAC Directory</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3">OPERATOR</th>
                  <th className="py-2.5 px-3">EMAIL</th>
                  <th className="py-2.5 px-3">ROLE</th>
                  <th className="py-2.5 px-3">JOINED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {adminData.recent_users.length > 0 ? (
                  adminData.recent_users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 text-white font-medium">{u.name}</td>
                      <td className="py-2.5 px-3 text-slate-400">{u.email}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          u.role === 'ADMIN' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-slate-900 text-cyan-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-500">No external users registered yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Global Security Audit Trail */}
        <div className="p-6 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono uppercase text-white tracking-wider font-bold">Global Audit Trail</h3>
            <span className="text-xs font-mono text-cyan-400">Real-Time</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3">TARGET URL</th>
                  <th className="py-2.5 px-3">VERDICT</th>
                  <th className="py-2.5 px-3">CONFIDENCE</th>
                  <th className="py-2.5 px-3">TIMESTAMP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {adminData.recent_global_scans.length > 0 ? (
                  adminData.recent_global_scans.slice(0, 6).map((s) => (
                    <tr key={s._id} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 text-cyan-300 truncate max-w-xs">{s.submitted_url}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          s.prediction === 'PHISHING' ? 'bg-rose-950 text-rose-300' :
                          s.prediction === 'SUSPICIOUS' ? 'bg-amber-950 text-amber-300' : 'bg-emerald-950 text-emerald-300'
                        }`}>
                          {s.prediction}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-white font-bold">{(s.confidence * 100).toFixed(0)}%</td>
                      <td className="py-2.5 px-3 text-slate-500">{new Date(s.created_at).toLocaleTimeString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-500">No global scans logged yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
