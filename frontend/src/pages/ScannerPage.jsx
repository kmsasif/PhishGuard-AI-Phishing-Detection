import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Search, 
  Terminal, 
  Copy, 
  Check, 
  Sparkles, 
  Layers, 
  Info, 
  ExternalLink 
} from 'lucide-react';
import api from '../services/api';

const ScannerPage = () => {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    let targetUrl = url.trim();
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    setScanning(true);
    setError(null);
    setResult(null);

    try {
      const res = await api.post('/scan', { url: targetUrl });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Scanning service failed. Check if ML service and backend are running.');
    } finally {
      setScanning(false);
    }
  };

  const copyReport = () => {
    if (!result) return;
    const reportText = `PhishGuard Threat Report
Target: ${result.url}
Prediction: ${result.prediction}
Confidence: ${(result.confidence * 100).toFixed(1)}%
Risk Level: ${result.risk_level}
Timestamp: ${new Date().toISOString()}`;

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getVerdictStyle = (prediction) => {
    switch (prediction) {
      case 'LEGITIMATE':
        return {
          border: 'border-emerald-500/40',
          bg: 'bg-emerald-950/40',
          text: 'text-emerald-400',
          icon: ShieldCheck,
          label: 'LEGITIMATE',
          desc: 'The machine learning model identifies structural features consistent with legitimate web domains.'
        };
      case 'SUSPICIOUS':
        return {
          border: 'border-amber-500/40',
          bg: 'bg-amber-950/40',
          text: 'text-amber-400',
          icon: AlertTriangle,
          label: 'SUSPICIOUS',
          desc: 'Anomalous lexical patterns detected. The URL contains warning markers or uncertain heuristics.'
        };
      case 'PHISHING':
        return {
          border: 'border-rose-500/40',
          bg: 'bg-rose-950/40',
          text: 'text-rose-400',
          icon: ShieldAlert,
          label: 'PHISHING',
          desc: 'High threat detected. The URL exhibits syntactic signatures strongly associated with credential harvesting.'
        };
      default:
        return {
          border: 'border-cyan-500/40',
          bg: 'bg-cyan-950/40',
          text: 'text-cyan-400',
          icon: Shield,
          label: 'UNKNOWN',
          desc: 'Awaiting inspection.'
        };
    }
  };

  const verdict = result ? getVerdictStyle(result.prediction) : null;
  const VerdictIcon = verdict ? verdict.icon : null;

  return (
    <div className="space-y-8 pb-12 max-w-5xl mx-auto">
      {/* Title */}
      <div className="space-y-2 text-center sm:text-left">
        <div className="text-xs font-mono text-cyan-400 flex items-center justify-center sm:justify-start gap-2">
          <Terminal className="w-4 h-4" />
          <span>CYBERNETIC THREAT RADAR</span>
        </div>
        <h1 className="text-3xl font-extrabold font-sans text-white">URL Deep-Inspection Scanner</h1>
        <p className="text-sm text-slate-400">
          Submit any suspicious domain or full URL path. The engine extracts 15 lexical features and performs ensemble classification.
        </p>
      </div>

      {/* Input Console */}
      <form onSubmit={handleScan} className="relative">
        <div className="p-3 rounded-2xl cyber-card-glow border border-cyan-500/30 space-y-3">
          <div className="flex items-center px-4 py-3 bg-navy-900/90 rounded-xl border border-slate-700/80 focus-within:border-cyan-400">
            <Search className="w-5 h-5 text-cyan-400 shrink-0 mr-3" />
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://paypal-security-auth.webscr-login.com/account/confirm"
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span>Zero Socket SSRF Protected: String is never visited over HTTP/TCP</span>
            </div>
            <button
              type="submit"
              disabled={scanning}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-bold font-mono text-sm rounded-xl shadow-cyber-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {scanning ? (
                <>
                  <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>EXTRACTING & PREDICTING...</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>INSPECT URL</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <div className="font-semibold font-mono">Scan Aborted</div>
            <div className="text-xs text-rose-200/80">{error}</div>
          </div>
        </div>
      )}

      {/* Result Panel */}
      {result && verdict && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main Verdict Card */}
          <div className={`p-6 sm:p-8 rounded-2xl cyber-card border ${verdict.border} space-y-6 shadow-cyber-md`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">TARGET SUBJECT</span>
                <div className="text-lg font-mono text-cyan-300 break-all font-semibold">{result.url}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyReport}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono text-slate-300 hover:text-white flex items-center gap-1.5 transition-all"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'COPIED' : 'COPY REPORT'}</span>
                </button>
              </div>
            </div>

            {/* Verdict & Confidence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className={`p-6 rounded-2xl ${verdict.bg} border ${verdict.border} flex items-center gap-4`}>
                <div className={`p-3 rounded-xl bg-slate-950/50 ${verdict.text}`}>
                  <VerdictIcon className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-mono text-slate-400">VERDICT</span>
                  <div className={`text-2xl font-black font-mono tracking-wider ${verdict.text}`}>
                    {verdict.label}
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">MODEL CONFIDENCE</span>
                <div className="text-3xl font-extrabold font-mono text-white">
                  {(result.confidence * 100).toFixed(1)}%
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full ${
                      result.risk_level === 'HIGH' ? 'bg-rose-500' :
                      result.risk_level === 'MODERATE' ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${result.confidence * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">RISK INDEX</span>
                <div className="text-3xl font-extrabold font-mono">
                  <span className={
                    result.risk_level === 'HIGH' ? 'text-rose-400' :
                    result.risk_level === 'MODERATE' ? 'text-amber-400' : 'text-emerald-400'
                  }>
                    {result.risk_level}
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-mono">Calibrated risk tier</div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-navy-950/60 p-4 rounded-xl border border-slate-800">
              <Info className="w-4 h-4 text-cyan-400 inline mr-2" />
              {verdict.desc}
            </p>
          </div>

          {/* Explainable AI & Feature Contribution */}
          {result.explanations && result.explanations.length > 0 && (
            <div className="p-6 rounded-2xl cyber-card space-y-4">
              <div className="flex items-center gap-2 text-cyan-400">
                <Sparkles className="w-5 h-5" />
                <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-white">
                  Explainable AI (XAI) — Top Observable Influences
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Key structural features in the URL that most heavily shifted the ensemble model towards this classification:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.explanations.map((exp, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-mono font-medium text-slate-200">{exp.feature}</span>
                      <div className="text-[11px] text-slate-500 font-mono">Observed value: {String(exp.value)}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-amber-950/60 border border-amber-800/60 text-amber-300 text-xs font-mono font-semibold">
                      {exp.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 15 Extracted Features Matrix */}
          {result.features && (
            <div className="p-6 rounded-2xl cyber-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-white">
                    Extracted URL Feature Matrix (15 Signals)
                  </h3>
                </div>
                <span className="text-xs font-mono text-cyan-400">DETERMINISTIC HEURISTICS</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {Object.entries(result.features).map(([key, val]) => (
                  <div key={key} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                    <div className="text-[10px] font-mono uppercase text-slate-400 truncate" title={key}>
                      {key.replace(/_/g, ' ')}
                    </div>
                    <div className="text-sm font-mono font-bold text-cyan-300">
                      {typeof val === 'boolean' ? (val ? 'TRUE' : 'FALSE') : val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security Recommendations */}
          {result.recommendations && (
            <div className="p-6 rounded-2xl cyber-card space-y-3">
              <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-cyan-400">
                Actionable Security Directives
              </h3>
              <ul className="space-y-2 text-xs text-slate-300 font-mono">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 p-2 rounded-lg bg-navy-900/60 border border-slate-800">
                    <span className="text-cyan-400 font-bold shrink-0">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScannerPage;
