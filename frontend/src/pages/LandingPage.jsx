import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Search, 
  Cpu, 
  Database, 
  Lock, 
  ExternalLink, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  Sparkles, 
  Activity,
  Terminal,
  FileText
} from 'lucide-react';
import api from '../services/api';

const LandingPage = () => {
  const [urlInput, setUrlInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState(null);
  const navigate = useNavigate();

  const handleQuickScan = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    let targetUrl = urlInput.trim();
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    setScanning(true);
    setScanResult(null);
    setScanError(null);

    try {
      const res = await api.post('/scan', { url: targetUrl });
      setScanResult(res.data);
    } catch (err) {
      setScanError(err.response?.data?.message || 'Scan failed. Ensure backend & ML services are active.');
    } finally {
      setScanning(false);
    }
  };

  const getPredictionColor = (prediction) => {
    switch (prediction) {
      case 'LEGITIMATE':
        return 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40';
      case 'SUSPICIOUS':
        return 'text-amber-400 border-amber-500/40 bg-amber-950/40';
      case 'PHISHING':
        return 'text-rose-400 border-rose-500/40 bg-rose-950/40';
      default:
        return 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40';
    }
  };

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20 overflow-hidden">
        {/* Ambient cyber glow background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyan-500/10 blur-[130px] -z-10 rounded-full"></div>
        <div className="absolute top-20 right-1/4 w-[400px] h-[300px] bg-blue-600/10 blur-[120px] -z-10 rounded-full"></div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            <span>NEXT-GEN CYBERSECURITY INTELLIGENCE</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white font-sans">
              PHISH<span className="text-cyan-400 drop-shadow-cyber-sm">GUARD</span>
            </h1>
            <p className="text-xl sm:text-2xl text-slate-300 font-medium max-w-2xl mx-auto">
              AI-Powered Phishing URL Detection System
            </p>
            <p className="text-slate-400 text-sm sm:text-base max-w-3xl mx-auto leading-relaxed">
              Analyze suspicious URLs, extract lexical risk signals, and decode deceptive phishing architectures with transparent machine learning and explainable security telemetry.
            </p>
          </div>

          {/* Quick Scanner Bar */}
          <div className="max-w-3xl mx-auto pt-4">
            <form onSubmit={handleQuickScan} className="relative">
              <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl cyber-card-glow border border-cyan-500/30 focus-within:border-cyan-400 transition-all">
                <div className="flex-1 flex items-center px-4 gap-3 bg-navy-900/60 rounded-xl border border-slate-800">
                  <Terminal className="w-5 h-5 text-cyan-400 shrink-0" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Enter suspicious URL (e.g. https://secure-login-paypal.com-verify.net)"
                    className="w-full py-3 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={scanning}
                  className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-bold font-mono text-sm rounded-xl shadow-cyber-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
                >
                  {scanning ? (
                    <>
                      <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin"></div>
                      <span>ANALYZING...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 text-navy-950" />
                      <span>SCAN URL</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between mt-3 text-xs text-slate-400 px-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Zero-Fetch URL Parsing (SSRF-Protected)</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 font-mono">
                <span>15 Structural Indicators</span>
                <span>•</span>
                <span>SHAP Diagnostics</span>
              </div>
            </div>

            {/* Error Notification */}
            {scanError && (
              <div className="mt-4 p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-center gap-3 text-left">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                <div>
                  <div className="font-semibold">Scan Error</div>
                  <div className="text-xs text-rose-200/80">{scanError}</div>
                </div>
              </div>
            )}

            {/* Quick Scan Result Display */}
            {scanResult && (
              <div className="mt-6 text-left cyber-card rounded-2xl p-6 border border-cyan-500/30 shadow-cyber-md space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Submitted Target</span>
                    <h3 className="text-base font-mono text-cyan-300 break-all">{scanResult.url}</h3>
                  </div>
                  <div className={`px-4 py-2 rounded-xl border font-mono font-bold text-sm tracking-wider flex items-center gap-2 ${getPredictionColor(scanResult.prediction)}`}>
                    {scanResult.prediction === 'PHISHING' && <ShieldAlert className="w-5 h-5" />}
                    {scanResult.prediction === 'SUSPICIOUS' && <AlertTriangle className="w-5 h-5" />}
                    {scanResult.prediction === 'LEGITIMATE' && <ShieldCheck className="w-5 h-5" />}
                    <span>{scanResult.prediction}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs text-slate-400 font-mono">CONFIDENCE SCORE</span>
                    <div className="text-2xl font-bold font-mono text-white mt-1">
                      {(scanResult.confidence * 100).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Model probability calibrated</div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs text-slate-400 font-mono">RISK LEVEL</span>
                    <div className="text-2xl font-bold font-mono text-white mt-1">
                      <span className={
                        scanResult.risk_level === 'HIGH' ? 'text-rose-400' :
                        scanResult.risk_level === 'MODERATE' ? 'text-amber-400' : 'text-emerald-400'
                      }>
                        {scanResult.risk_level}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Tiered risk index</div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                    <span className="text-xs text-slate-400 font-mono">CLASSIFICATION ALGORITHM</span>
                    <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
                      Random Forest
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">Ensemble Classifier</div>
                  </div>
                </div>

                {/* Key Observations / Explanations */}
                {scanResult.explanations && scanResult.explanations.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      Key Observable Risk Signals
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {scanResult.explanations.map((exp, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-navy-900/70 border border-slate-800 text-xs flex items-center justify-between">
                          <span className="text-slate-300 font-mono">{exp.feature}</span>
                          <span className="text-amber-400 font-mono font-semibold">{exp.impact}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {scanResult.recommendations && (
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                    <div className="text-xs font-mono text-cyan-400 font-semibold uppercase">Security Directives</div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {scanResult.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-cyan-400 font-bold">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-xs font-mono tracking-widest text-cyan-400 uppercase">Detection Pipeline</h2>
          <h3 className="text-3xl font-bold text-white">How PhishGuard Inspects URLs</h3>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">
            Traditional blacklists fail against freshly spawned URLs. PhishGuard evaluates the structural morphology and statistical entropy of the URL string.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl cyber-card space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono font-bold text-lg">
              01
            </div>
            <h4 className="text-lg font-bold text-white">URL Parsing</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Safe RFC-compliant lexical parsing isolates protocol, hostname, port, directory path, query arguments, and fragment parameters without initiating a socket connection.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono font-bold text-lg">
              02
            </div>
            <h4 className="text-lg font-bold text-white">Feature Vector</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Transforms the string into a 15-dimensional numeric feature vector including subdomain count, IP address embedding, special character entropy, and keyword signatures.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono font-bold text-lg">
              03
            </div>
            <h4 className="text-lg font-bold text-white">Ensemble ML</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              The feature vector passes through our trained Random Forest ensemble classifier trained on verified legitimate and phishing datasets with stratified split evaluation.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono font-bold text-lg">
              04
            </div>
            <h4 className="text-lg font-bold text-white">Explainability</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generates SHAP feature-importance explanations and maps output probabilities into actionable threat tiers: Legitimate, Suspicious, or Phishing.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-xs font-mono tracking-widest text-cyan-400 uppercase">Platform Capabilities</h2>
          <h3 className="text-3xl font-bold text-white">Cybersecurity Engineering Standard</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl cyber-card space-y-3">
            <Cpu className="w-8 h-8 text-cyan-400" />
            <h4 className="text-base font-bold text-white">Genuine Machine Learning</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Trained on thousands of real-world phishing and legitimate URLs. Includes ROC-AUC benchmarking, confusion matrices, and precision-recall trade-off monitoring.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-3">
            <Layers className="w-8 h-8 text-cyan-400" />
            <h4 className="text-base font-bold text-white">Explainable AI (XAI)</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              No black-box opacity. PhishGuard isolates the exact lexical and syntactic signals that triggered the threat detection, helping analysts audit alerts.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-3">
            <ShieldAlert className="w-8 h-8 text-cyan-400" />
            <h4 className="text-base font-bold text-white">SSRF Immunity Guarantee</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              The engine operates strictly on lexical and structural analysis of the URL characters. Untrusted URLs are never visited, downloaded, or evaluated over TCP.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-3">
            <Activity className="w-8 h-8 text-cyan-400" />
            <h4 className="text-base font-bold text-white">Telemetry & Threat Analytics</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Track historical scanning trends, monitor daily threat frequency, view risk distribution graphs, and export audit trails via CSV for compliance.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-3">
            <Lock className="w-8 h-8 text-cyan-400" />
            <h4 className="text-base font-bold text-white">Role-Based Access Control</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enterprise role segregation for standard Analysts and Administrators. Protects user privacy while providing global oversight.
            </p>
          </div>

          <div className="p-6 rounded-2xl cyber-card space-y-3">
            <Database className="w-8 h-8 text-cyan-400" />
            <h4 className="text-base font-bold text-white">Persistent Audit Vault</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              MongoDB Mongoose schema with automated indexing, rate limiting, and security event logging for forensic correlation.
            </p>
          </div>
        </div>
      </section>

      {/* Security Disclaimer Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 text-slate-300 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-semibold font-mono text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>CRITICAL SECURITY ADVISORY & ETHICAL BOUNDARY</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            PhishGuard outputs automated risk probabilities based on URL features and machine learning algorithms. High model confidence indicates structural alignment with known attack patterns, while a legitimate classification does not guarantee the target is free of zero-day exploits, session hijacking, or subsequent compromise. Always verify domains with multi-factor authentication and official channels.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <h3 className="text-3xl font-bold text-white font-sans">Ready to Inspect Malicious URLs?</h3>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Create an analyst account to access complete scan history, CSV exports, threat telemetry, and model monitoring tools.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register"
            className="px-6 py-3 bg-cyan-400 hover:bg-cyan-300 text-navy-950 font-bold font-mono text-sm rounded-xl shadow-cyber-md transition-all flex items-center gap-2"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/metrics"
            className="px-6 py-3 cyber-card hover:border-cyan-500/40 text-slate-300 hover:text-white font-mono text-sm rounded-xl transition-all"
          >
            Inspect ML Performance
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
