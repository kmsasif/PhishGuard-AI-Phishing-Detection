import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Layers, 
  CheckCircle2, 
  BarChart2, 
  HelpCircle, 
  ShieldAlert, 
  Database,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import api from '../services/api';

const ModelMetrics = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await api.get('/admin/model-metrics');
        if (res?.data && res.data.model_trained !== false) {
          setMetrics(res.data);
        } else {
          setMetrics(null);
          setError(
            res?.data?.message ||
              'ML model has not been trained yet. Run ml-service/src/train.py to generate evaluation metrics.'
          );
        }
      } catch (err) {
        console.error('Failed to load metrics:', err);
        setError('Unable to reach the backend/ML service to retrieve model evaluation metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-16 flex flex-col items-center justify-center gap-3 text-slate-400 font-mono text-sm">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        <span>Loading ML Model Telemetry...</span>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <div className="p-8 rounded-2xl cyber-card border border-amber-500/30 bg-amber-950/20 space-y-4 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Model Evaluation Metrics Unavailable</h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">{error}</p>
          <p className="text-xs font-mono text-slate-400">
            Train and evaluate the classifier via: <code className="text-cyan-300">cd ml-service && python src/train.py</code>
          </p>
        </div>
      </div>
    );
  }

  const featureChartData = metrics?.feature_importance
    ? Object.entries(metrics.feature_importance)
        .map(([feature, importance]) => ({
          name: feature.replace(/_/g, ' '),
          importance: Number((importance * 100).toFixed(2))
        }))
        .sort((a, b) => b.importance - a.importance)
        .slice(0, 10)
    : [];

  return (
    <div className="space-y-8 pb-12 max-w-6xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            <span>ALGORITHMIC PERFORMANCE TELEMETRY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white">Machine Learning Model Monitor</h1>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-xs font-mono text-cyan-300">
          <Award className="w-4 h-4 text-cyan-400" />
          <span>Champion: {metrics?.model_name || 'Ensemble'}</span>
        </div>
      </div>

      {/* Model Spec Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl cyber-card space-y-1">
          <span className="text-xs font-mono text-slate-400">MODEL ARCHITECTURE</span>
          <div className="text-sm font-bold font-mono text-cyan-300 truncate">{metrics?.model_name}</div>
          <div className="text-[10px] text-slate-500 font-mono">v{metrics?.model_version}</div>
        </div>

        <div className="p-4 rounded-2xl cyber-card space-y-1">
          <span className="text-xs font-mono text-slate-400">CORPUS SIZE</span>
          <div className="text-sm font-bold font-mono text-white">{metrics?.dataset_size?.toLocaleString()} URLs</div>
          <div className="text-[10px] text-slate-500 font-mono">Train: {metrics?.train_size} | Test: {metrics?.test_size}</div>
        </div>

        <div className="p-4 rounded-2xl cyber-card space-y-1">
          <span className="text-xs font-mono text-slate-400">FEATURE VECTOR</span>
          <div className="text-sm font-bold font-mono text-white">{metrics?.features_count} Signals</div>
          <div className="text-[10px] text-slate-500 font-mono">Lexical + Structural</div>
        </div>

        <div className="p-4 rounded-2xl cyber-card space-y-1">
          <span className="text-xs font-mono text-slate-400">DATASET ORIGIN</span>
          <div className="text-sm font-bold font-mono text-cyan-400 truncate" title={metrics?.dataset_name}>
            {metrics?.dataset_name || 'Curated Dataset'}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Stratified 80/20</div>
        </div>
      </div>

      {/* Performance Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-cyan-500/20">
          <span className="text-xs font-mono text-slate-400">ACCURACY</span>
          <div className="text-3xl font-mono font-extrabold text-cyan-400">
            {(metrics?.accuracy * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Overall test set accuracy</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-emerald-500/20">
          <span className="text-xs font-mono text-slate-400">PRECISION</span>
          <div className="text-3xl font-mono font-extrabold text-emerald-400">
            {(metrics?.precision * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Phishing false positive guard</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-blue-500/20">
          <span className="text-xs font-mono text-slate-400">RECALL</span>
          <div className="text-3xl font-mono font-extrabold text-blue-400">
            {(metrics?.recall * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Catch rate of phishing attacks</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-purple-500/20">
          <span className="text-xs font-mono text-slate-400">F1-SCORE</span>
          <div className="text-3xl font-mono font-extrabold text-purple-400">
            {(metrics?.f1_score * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Harmonic balance metric</div>
        </div>

        <div className="p-5 rounded-2xl cyber-card space-y-2 border border-amber-500/20">
          <span className="text-xs font-mono text-slate-400">ROC-AUC</span>
          <div className="text-3xl font-mono font-extrabold text-amber-400">
            {(metrics?.roc_auc * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Discrimination capacity</div>
        </div>
      </div>

      {/* Feature Importance & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feature Importance Horizontal Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-mono uppercase text-white tracking-wider font-bold">
                Feature Gini Importance (Top 10)
              </h3>
              <p className="text-xs text-slate-400">Relative impact of lexical signals in distinguishing attacks</p>
            </div>
            <span className="text-xs font-mono text-cyan-400">Gini Impurity</span>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={featureChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={11} fontFamily="monospace" unit="%" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} fontFamily="monospace" width={140} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0f1d', borderColor: '#0891b2', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="importance" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Importance %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confusion Matrix Visual */}
        <div className="p-6 rounded-2xl cyber-card space-y-4">
          <h3 className="text-sm font-mono uppercase text-white tracking-wider font-bold">
            Test Confusion Matrix
          </h3>
          <p className="text-xs text-slate-400">
            Performance on {metrics?.test_size?.toLocaleString() ?? 0} holdout validation samples
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 text-center font-mono">
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40">
              <span className="text-[10px] text-emerald-400">TRUE NEGATIVE (TN)</span>
              <div className="text-2xl font-bold text-white mt-1">
                {metrics?.confusion_matrix?.[0]?.[0] ?? 0}
              </div>
              <span className="text-[10px] text-slate-400">Legitimate Classified Correctly</span>
            </div>

            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40">
              <span className="text-[10px] text-rose-400">FALSE POSITIVE (FP)</span>
              <div className="text-2xl font-bold text-white mt-1">
                {metrics?.confusion_matrix?.[0]?.[1] ?? 0}
              </div>
              <span className="text-[10px] text-slate-400">Legitimate Flagged Phishing</span>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40">
              <span className="text-[10px] text-amber-400">FALSE NEGATIVE (FN)</span>
              <div className="text-2xl font-bold text-white mt-1">
                {metrics?.confusion_matrix?.[1]?.[0] ?? 0}
              </div>
              <span className="text-[10px] text-slate-400">Phishing Missed (False Negative)</span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40">
              <span className="text-[10px] text-emerald-400">TRUE POSITIVE (TP)</span>
              <div className="text-2xl font-bold text-white mt-1">
                {metrics?.confusion_matrix?.[1]?.[1] ?? 0}
              </div>
              <span className="text-[10px] text-slate-400">Phishing Intercepted</span>
            </div>
          </div>

          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-snug">
            False-negative count: {metrics?.confusion_matrix?.[1]?.[0] ?? 0} out of{' '}
            {(metrics?.confusion_matrix?.[1]?.[0] ?? 0) + (metrics?.confusion_matrix?.[1]?.[1] ?? 0)} phishing test samples
            ({((metrics?.recall ?? 0) * 100).toFixed(1)}% recall).
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelMetrics;
