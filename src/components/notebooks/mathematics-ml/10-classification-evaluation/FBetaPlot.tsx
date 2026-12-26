import React, { useState } from 'react';

function computeFBeta(precision: number, recall: number, beta: number): number {
  if (precision === 0 && recall === 0) return 0;
  const b2 = beta * beta;
  const denom = b2 * precision + recall;
  return denom === 0 ? 0 : ((1 + b2) * precision * recall) / denom;
}

export default function FBetaPlot() {
  const [precision, setPrecision] = useState<number>(0.85);
  const [recall, setRecall] = useState<number>(0.45);
  const [beta, setBeta] = useState<number>(1.0);

  const currentF = computeFBeta(precision, recall, beta);

  const w = 480;
  const h = 210;
  const pad = { top: 20, right: 24, bottom: 34, left: 42 };
  const betaMin = 0.2;
  const betaMax = 3.0;

  const toX = (b: number) =>
    pad.left + ((b - betaMin) / (betaMax - betaMin)) * (w - pad.left - pad.right);
  const toY = (val: number) =>
    h - pad.bottom - val * (h - pad.top - pad.bottom);

  const pts: string[] = [];
  for (let b = betaMin; b <= betaMax + 0.001; b += 0.05) {
    pts.push(`${toX(b).toFixed(1)},${toY(computeFBeta(precision, recall, b)).toFixed(1)}`);
  }

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Graph
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            How &beta; Controls the F<sub>&beta;</sub>-Score
          </h3>
          <p className="text-xs text-slate-500">
            &beta; &lt; 1 weights Precision more; &beta; = 1 is balanced F1; &beta; &gt; 1 weights Recall more.
          </p>
        </div>
        <div className="text-right font-mono">
          <div className="text-xs text-slate-500">Current F<sub>{beta.toFixed(1)}</sub></div>
          <div className="text-xl font-bold text-blue-700">{(currentF * 100).toFixed(1)}%</div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-5 p-4 rounded-xl bg-slate-50 border border-slate-100">
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">Precision (P)</span>
            <span className="text-emerald-700 font-bold">{(precision * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={precision}
            onChange={(e) => setPrecision(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">Recall (R)</span>
            <span className="text-amber-700 font-bold">{(recall * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={recall}
            onChange={(e) => setRecall(Number(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">&beta; Weight</span>
            <span className="text-blue-700 font-bold">&beta; = {beta.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={3.0}
            step={0.1}
            value={beta}
            onChange={(e) => setBeta(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { label: 'F0.5 (Favor Precision)', val: 0.5 },
          { label: 'F1 (Balanced)', val: 1.0 },
          { label: 'F2 (Favor Recall)', val: 2.0 },
        ].map((p) => (
          <button
            key={p.val}
            onClick={() => setBeta(p.val)}
            className={`px-3 py-1 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
              Math.abs(beta - p.val) < 0.05
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* SVG Curve */}
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
        <line x1={pad.left} y1={h - pad.bottom} x2={w - pad.right} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />

        {/* Reference lines for Precision & Recall */}
        <line x1={pad.left} y1={toY(precision)} x2={w - pad.right} y2={toY(precision)} stroke="#10b981" strokeWidth="1.2" strokeDasharray="4,4" />
        <line x1={pad.left} y1={toY(recall)} x2={w - pad.right} y2={toY(recall)} stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="4,4" />

        {/* F_beta curve */}
        <path d={`M ${pts.join(' L ')}`} fill="none" stroke="#2563eb" strokeWidth="2.5" />

        {/* Current beta marker */}
        <line x1={toX(beta)} y1={pad.top} x2={toX(beta)} y2={h - pad.bottom} stroke="#1e293b" strokeWidth="1.2" strokeDasharray="3,3" />
        <circle cx={toX(beta)} cy={toY(currentF)} r="5" fill="#2563eb" />

        {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((b) => (
          <text key={b} x={toX(b)} y={h - 14} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
            {b.toFixed(1)}
          </text>
        ))}
        <text x={w / 2} y={h - 2} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
          &beta;
        </text>
      </svg>
    </div>
  );
}
