import React, { useState } from 'react';

export default function RandomForestPlot() {
  const [nTrees, setNTrees] = useState<number>(15);

  // Illustrative variance curve: Var_avg = rho * sigma^2 + ((1 - rho) / B) * sigma^2
  const sigma2 = 1.0;
  const rho = 0.25; // correlation between trees (reduced by feature randomness)
  const rhoBagging = 0.6; // higher correlation without feature randomness

  const calcVar = (b: number, r: number) => r * sigma2 + ((1 - r) / b) * sigma2;

  const w = 480;
  const h = 210;
  const pad = { top: 20, right: 20, bottom: 34, left: 44 };
  const toX = (b: number) => pad.left + ((b - 1) / 49) * (w - pad.left - pad.right);
  const toY = (v: number) => h - pad.bottom - v * (h - pad.top - pad.bottom);

  const rfPts = Array.from({ length: 50 }, (_, i) => `${toX(i + 1).toFixed(1)},${toY(calcVar(i + 1, rho)).toFixed(1)}`).join(' L ');
  const bagPts = Array.from({ length: 50 }, (_, i) => `${toX(i + 1).toFixed(1)},${toY(calcVar(i + 1, rhoBagging)).toFixed(1)}`).join(' L ');

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Variance Reduction Plot
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Bagging vs Random Forest Variance
          </h3>
          <p className="text-xs text-slate-500">
            Adding trees lowers variance; feature randomness lowers correlation (&rho;) for an even bigger drop.
          </p>
        </div>
        <div className="text-xs font-mono text-right">
          <div>RF Var: <strong className="text-emerald-700">{calcVar(nTrees, rho).toFixed(2)}</strong></div>
          <div>Bagging Var: <strong className="text-amber-700">{calcVar(nTrees, rhoBagging).toFixed(2)}</strong></div>
        </div>
      </div>

      <div className="my-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
        <div className="flex justify-between text-xs font-mono mb-1">
          <span className="text-slate-600 font-semibold">Number of Trees (B)</span>
          <span className="text-blue-700 font-bold">B = {nTrees}</span>
        </div>
        <input
          type="range"
          min={1}
          max={50}
          step={1}
          value={nTrees}
          onChange={(e) => setNTrees(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
        <line x1={pad.left} y1={h - pad.bottom} x2={w - pad.right} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />

        <path d={`M ${bagPts}`} fill="none" stroke="#d97706" strokeWidth="2.2" />
        <path d={`M ${rfPts}`} fill="none" stroke="#059669" strokeWidth="2.5" />

        <line x1={toX(nTrees)} y1={pad.top} x2={toX(nTrees)} y2={h - pad.bottom} stroke="#1e293b" strokeWidth="1.2" strokeDasharray="3,3" />
        <circle cx={toX(nTrees)} cy={toY(calcVar(nTrees, rhoBagging))} r="4" fill="#d97706" />
        <circle cx={toX(nTrees)} cy={toY(calcVar(nTrees, rho))} r="4" fill="#059669" />

        {[1, 10, 20, 30, 40, 50].map((b) => (
          <text key={b} x={toX(b)} y={h - 14} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">{b}</text>
        ))}
        <text x={w / 2} y={h - 2} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">Number of Trees (B)</text>
      </svg>

      <div className="mt-2 flex gap-4 text-xs font-mono text-slate-600 justify-center">
        <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-amber-600 inline-block"></span>Bagging (&rho; = 0.60)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-600 inline-block"></span>Random Forest (&rho; = 0.25)</span>
      </div>
    </div>
  );
}
