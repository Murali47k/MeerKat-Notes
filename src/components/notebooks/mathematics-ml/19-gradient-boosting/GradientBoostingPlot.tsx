import React, { useState } from 'react';

const XS = [0, 1, 2, 3, 4, 5, 6, 7];
const YS = [0.2, 0.9, 1.0, 0.4, -0.5, -0.9, -0.6, 0.1];

export default function GradientBoostingPlot() {
  const [stage, setStage] = useState<number>(2);
  const lr = 0.5;
  const meanY = YS.reduce((s, y) => s + y, 0) / YS.length;

  // Build simple additive predictions by moving each point closer to y by learning rate each stage
  const preds = YS.map((y) => {
    let f = meanY;
    for (let s = 0; s < stage; s++) {
      const residual = y - f;
      f += lr * residual;
    }
    return f;
  });

  const mse = YS.reduce((s, y, i) => s + (y - preds[i]) ** 2, 0) / YS.length;

  const w = 480;
  const h = 210;
  const pad = { top: 20, right: 20, bottom: 32, left: 40 };
  const toX = (x: number) => pad.left + (x / 7) * (w - pad.left - pad.right);
  const toY = (y: number) => h - pad.bottom - ((y + 1.2) / 2.5) * (h - pad.top - pad.bottom);

  const linePath = preds.map((p, i) => `${toX(XS[i]).toFixed(1)},${toY(p).toFixed(1)}`).join(' L ');

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Boosting Stages
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Additive Model Fitting Residuals
          </h3>
          <p className="text-xs text-slate-500">
            Each stage adds a small correction (&eta; = 0.5) toward the remaining residual (dashed line).
          </p>
        </div>
        <div className="text-xs font-mono px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
          MSE: <strong>{mse.toFixed(3)}</strong>
        </div>
      </div>

      <div className="my-4 p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-4">
        <span className="text-xs font-mono font-semibold text-slate-600 shrink-0">Stage (m = {stage})</span>
        <input
          type="range"
          min={0}
          max={6}
          step={1}
          value={stage}
          onChange={(e) => setStage(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto rounded-xl border border-slate-100 bg-slate-50/40">
        <line x1={pad.left} y1={toY(0)} x2={w - pad.right} y2={toY(0)} stroke="#e2e8f0" strokeWidth="1" />
        {/* Residuals */}
        {XS.map((x, i) => (
          <line key={i} x1={toX(x)} y1={toY(preds[i])} x2={toX(x)} y2={toY(YS[i])} stroke="#e11d48" strokeWidth="1.5" strokeDasharray="3,2" />
        ))}
        {/* Model curve */}
        <path d={`M ${linePath}`} fill="none" stroke="#2563eb" strokeWidth="2.5" />
        {/* True points */}
        {XS.map((x, i) => (
          <circle key={i} cx={toX(x)} cy={toY(YS[i])} r="4.5" fill="#0f172a" />
        ))}
      </svg>
    </div>
  );
}
