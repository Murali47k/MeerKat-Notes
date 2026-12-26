import React, { useState } from 'react';

export default function ThresholdPlot() {
  const [tau, setTau] = useState<number>(0.5);

  // Smooth illustrative tradeoff curves for an imbalanced classifier
  const precision = (t: number) => Math.min(0.98, 0.15 + 0.88 * Math.pow(t, 1.3));
  const recall = (t: number) => Math.max(0.05, 1.0 - 0.92 * Math.pow(t, 1.8));
  const f1 = (t: number) => {
    const p = precision(t);
    const r = recall(t);
    return (2 * p * r) / (p + r);
  };

  const w = 480;
  const h = 210;
  const pad = { top: 20, right: 20, bottom: 32, left: 42 };
  const toX = (t: number) => pad.left + t * (w - pad.left - pad.right);
  const toY = (v: number) => h - pad.bottom - v * (h - pad.top - pad.bottom);

  const mkPath = (fn: (t: number) => number) =>
    'M ' + Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      return `${toX(t).toFixed(1)},${toY(fn(t)).toFixed(1)}`;
    }).join(' L ');

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Threshold Tuning
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Precision, Recall &amp; F1 vs Threshold (&tau;)
          </h3>
        </div>
        <div className="flex gap-2 text-xs font-mono">
          <span className="text-emerald-700">P: <strong>{(precision(tau) * 100).toFixed(0)}%</strong></span>
          <span className="text-amber-700">R: <strong>{(recall(tau) * 100).toFixed(0)}%</strong></span>
          <span className="text-blue-700">F1: <strong>{(f1(tau) * 100).toFixed(0)}%</strong></span>
        </div>
      </div>

      <div className="my-4 p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-4">
        <span className="text-xs font-mono font-semibold text-slate-600 shrink-0">&tau; = {tau.toFixed(2)}</span>
        <input
          type="range"
          min={0.05}
          max={0.95}
          step={0.05}
          value={tau}
          onChange={(e) => setTau(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
        <line x1={pad.left} y1={h - pad.bottom} x2={w - pad.right} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />

        <path d={mkPath(precision)} fill="none" stroke="#059669" strokeWidth="2.2" />
        <path d={mkPath(recall)} fill="none" stroke="#d97706" strokeWidth="2.2" />
        <path d={mkPath(f1)} fill="none" stroke="#2563eb" strokeWidth="2.5" />

        <line x1={toX(tau)} y1={pad.top} x2={toX(tau)} y2={h - pad.bottom} stroke="#1e293b" strokeWidth="1.2" strokeDasharray="3,3" />
        <circle cx={toX(tau)} cy={toY(precision(tau))} r="4" fill="#059669" />
        <circle cx={toX(tau)} cy={toY(recall(tau))} r="4" fill="#d97706" />
        <circle cx={toX(tau)} cy={toY(f1(tau))} r="4" fill="#2563eb" />

        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <text key={t} x={toX(t)} y={h - 14} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">{t}</text>
        ))}
        <text x={w / 2} y={h - 2} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">Decision Threshold (&tau;)</text>
      </svg>
    </div>
  );
}
