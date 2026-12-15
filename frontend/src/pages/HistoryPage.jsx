import React, { useState, useEffect } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  Trash2, 
  Download, 
  ExternalLink, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  X
} from 'lucide-react';
import api from '../services/api';

const HistoryPage = () => {
  const [scans, setScans] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/scan/history', {
        params: {
          page,
          limit,
          search: search.trim() || undefined,
          prediction: filter !== 'ALL' ? filter : undefined,
        }
      });
      setScans(res.data.scans || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Error fetching scan history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, filter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this scan record?')) return;
    try {
      await api.delete(`/scan/${id}`);
      fetchHistory();
      if (selectedScan?._id === id) setSelectedScan(null);
    } catch (err) {
      alert('Failed to delete scan record.');
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await api.get('/scan/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `phishguard_scans_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export CSV. Please try again.');
    }
  };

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

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 flex items-center gap-2">
            <History className="w-4 h-4" />
            <span>PERSISTENT SCAN VAULT</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white">Scan History & Telemetry</h1>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 font-mono text-xs rounded-xl shadow-cyber-sm transition-all flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>EXPORT CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl cyber-card flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="w-full md:w-96 flex items-center px-3 py-2 rounded-xl bg-navy-900 border border-slate-700 focus-within:border-cyan-400">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by URL or hostname..."
            className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
          />
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 font-mono text-xs">
          <span className="text-slate-400 text-xs shrink-0 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {['ALL', 'LEGITIMATE', 'SUSPICIOUS', 'PHISHING'].map((cat) => (
            <button
              key={cat}
              onClick={() => { setFilter(cat); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${
                filter === cat
                  ? 'bg-cyan-950 border-cyan-400 text-cyan-300 shadow-cyber-sm'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="p-6 rounded-2xl cyber-card space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4">TARGET URL</th>
                <th className="py-3 px-4">VERDICT</th>
                <th className="py-3 px-4">CONFIDENCE</th>
                <th className="py-3 px-4">RISK LEVEL</th>
                <th className="py-3 px-4">TIMESTAMP</th>
                <th className="py-3 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500 font-mono">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                      <span>Retrieving scan telemetry...</span>
                    </div>
                  </td>
                </tr>
              ) : scans.length > 0 ? (
                scans.map((scan) => (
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
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedScan(scan)}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(scan._id)}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500 font-mono">
                    No matching scan telemetry found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs font-mono text-slate-400">
          <span>Showing {scans.length} of {total} records</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40 hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-white">
              {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40 hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal for Detailed Scan Record */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl cyber-card-glow rounded-2xl p-6 border border-cyan-500/40 space-y-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                <h3 className="font-mono text-sm font-bold text-white">Telemetry Audit Record</h3>
              </div>
              <button
                onClick={() => setSelectedScan(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-400">TARGET URL</span>
                <div className="text-cyan-300 font-semibold break-all">{selectedScan.submitted_url}</div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-slate-400">VERDICT</span>
                  <div className="mt-1">{getBadge(selectedScan.prediction)}</div>
                </div>
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-slate-400">CONFIDENCE</span>
                  <div className="text-white font-bold text-base mt-1">{(selectedScan.confidence * 100).toFixed(1)}%</div>
                </div>
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <span className="text-slate-400">RISK TIER</span>
                  <div className="text-base font-bold mt-1 text-cyan-400">{selectedScan.risk_level}</div>
                </div>
              </div>

              {selectedScan.extracted_features && (
                <div className="space-y-2">
                  <span className="text-slate-300 font-semibold">EXTRACTED FEATURES MATRIX</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-navy-950/80 rounded-xl border border-slate-800 max-h-48 overflow-y-auto">
                    {Object.entries(selectedScan.extracted_features).map(([k, v]) => (
                      <div key={k} className="p-2 bg-slate-900/40 rounded border border-slate-800/60">
                        <div className="text-[10px] text-slate-400 truncate">{k}</div>
                        <div className="text-xs font-bold text-cyan-300">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedScan.recommendations && (
                <div className="space-y-2">
                  <span className="text-slate-300 font-semibold">SECURITY DIRECTIVES</span>
                  <ul className="space-y-1.5 p-3 bg-navy-950/80 rounded-xl border border-slate-800">
                    {selectedScan.recommendations.map((r, i) => (
                      <li key={i} className="text-slate-400 flex items-start gap-2">
                        <span className="text-cyan-400 font-bold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedScan(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 rounded-xl"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
