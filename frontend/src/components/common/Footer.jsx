import React from 'react';
import { Shield, ShieldAlert, Cpu, Terminal, GitBranch, AlertTriangle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-navy-950/90 text-slate-400 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span className="font-mono font-bold text-white text-sm tracking-wider">PHISHGUARD</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Automated cybersecurity intelligence system classifying web threats using lexical heuristics and ensemble machine learning.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              ML Inference Pipeline Online
            </div>
          </div>

          <div>
            <h4 className="text-slate-200 font-semibold font-mono text-xs uppercase tracking-wider mb-3">Intelligence</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="hover:text-cyan-400 cursor-pointer">URL Feature Extraction (15 Signals)</span></li>
              <li><span className="hover:text-cyan-400 cursor-pointer">Ensemble Classifier Metrics</span></li>
              <li><span className="hover:text-cyan-400 cursor-pointer">Explainable AI (SHAP Explanations)</span></li>
              <li><span className="hover:text-cyan-400 cursor-pointer">Automated Risk Tiering</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-200 font-semibold font-mono text-xs uppercase tracking-wider mb-3">Frameworks</h4>
            <ul className="space-y-2 text-xs font-mono">
              <li>Python 3.11 & FastAPI</li>
              <li>Scikit-Learn & XGBoost</li>
              <li>Node.js 20 & Express</li>
              <li>MongoDB Mongoose Cluster</li>
              <li>React 18 & Tailwind CSS</li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-200 font-semibold font-mono text-xs uppercase tracking-wider mb-3">Important Notice</h4>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Automated Risk Assessment</span>
              </div>
              <p className="text-slate-400 leading-snug">
                PhishGuard predictions represent statistical probabilities based on URL telemetry. Safe verdicts do not guarantee absolute protection against zero-day exploits.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© {new Date().getFullYear()} PhishGuard Cyber Intelligence Platform. All rights reserved.</p>
          <div className="flex items-center gap-6 font-mono text-slate-400">
            <span>RFC 3986 Compliant</span>
            <span>Zero SSRF Sandbox</span>
            <span>Version 1.0.0-PROD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
