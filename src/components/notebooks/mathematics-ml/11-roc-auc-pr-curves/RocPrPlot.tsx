import React, { useMemo, useState } from 'react';

// Generate synthetic predicted probabilities for positives and negatives
function buildScores(skewed: boolean): { prob: number; label: 0 | 1 }[] {
  const items: { prob: number; label: 0 | 1 }[] = [];
  const nPos = skewed ? 10 : 50;
  const nNeg = skewed ? 190 : 50;

  // Deterministic spread of scores: positives mostly higher, negatives mostly lower, with overlap
  for (let i = 0; i < nPos; i++) {
    const t = (i + 0.5) / nPos;
    const prob = Math.min(0.98, Math.max(0.12, 0.35 + 0.58 * t));
    items.push({ prob, label: 1 });
  }
  for (let i = 0; i < nNeg; i++) {
    const t = (i + 0.5) / nNeg;
    const prob = Math.min(0.88, Math.max(0.02, 0.05 + 0.55 * Math.pow(t, 1.4)));
    items.push({ prob, label: 0 });
  }
  return items;
}

function evalAtThreshold(data: { prob: number; label: 0 | 1 }[], tau: number) {
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  for (const d of data) {
    const pred = d.prob >= tau ? 1 : 0;
    if (pred === 1 && d.label === 1) tp++;
    else if (pred === 1 && d.label === 0) fp++;
    else if (pred === 0 && d.label === 1) fn++;
    else tn++;
  }
  const tpr = tp + fn > 0 ? tp / (tp + fn) : 0; // Sensitivity / Recall
  const tnr = tn + fp > 0 ? tn / (tn + fp) : 0; // Specificity
  const fpr = 1 - tnr;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 1;
  const accuracy = (tp + tn) / data.length;
  return { tp, fp, fn, tn, tpr, tnr, fpr, precision, accuracy };
}

export default function RocPrPlot() {
  const [skewed, setSkewed] = useState<boolean>(true);
  const [tau, setTau] = useState<number>(0.5);

  const { data, rocPts, prPts, auc } = useMemo(() => {
    const d = buildScores(skewed);
    const thresholds = Array.from({ length: 41 }, (_, i) => 1 - i / 40);
    const roc = thresholds.map((t) => {
      const m = evalAtThreshold(d, t);
      return { x: m.fpr, y: m.tpr };
    });
    const pr = thresholds.map((t) => {
      const m = evalAtThreshold(d, t);
      return { x: m.tpr, y: m.precision };
    });

    let area = 0;
    for (let i = 1; i < roc.length; i++) {
      area += ((roc[i].x - roc[i - 1].x) * (roc[i].y + roc[i - 1].y)) / 2;
    }
    return { data: d, rocPts: roc, prPts: pr, auc: Math.abs(area) };
  }, [skewed]);

  const cur = evalAtThreshold(data, tau);

  const w = 320;
  const h = 210;
  const pad = { top: 18, right: 18, bottom: 32, left: 38 };
  const toX = (v: number) => pad.left + v * (w - pad.left - pad.right);
  const toY = (v: number) => h - pad.bottom - v * (h - pad.top - pad.bottom);

  const toPath = (pts: { x: number; y: number }[]) =>
    'M ' + pts.map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`).join(' L ');

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Curves
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            ROC vs Precision-Recall Explorer
          </h3>
          <p className="text-xs text-slate-500">
            Switch between Balanced and Skewed datasets and slide the threshold &tau;.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setSkewed(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              !skewed
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Balanced (50/50)
          </button>
          <button
            onClick={() => setSkewed(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              skewed
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Skewed (5% Pos)
          </button>
        </div>
      </div>

      {/* Threshold Slider */}
      <div className="my-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
        <div className="flex justify-between text-xs font-mono mb-1.5">
          <span className="text-slate-600 font-semibold">Decision Threshold (&tau;)</span>
          <span className="text-blue-700 font-bold">&tau; = {tau.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.05}
          max={0.95}
          step={0.05}
          value={tau}
          onChange={(e) => setTau(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
        />
        <div className="flex flex-wrap gap-3 mt-3 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
            Accuracy: <strong>{(cur.accuracy * 100).toFixed(1)}%</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-emerald-700">
            Sensitivity (TPR): <strong>{(cur.tpr * 100).toFixed(1)}%</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-blue-700">
            Specificity (TNR): <strong>{(cur.tnr * 100).toFixed(1)}%</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-amber-700">
            Precision: <strong>{(cur.precision * 100).toFixed(1)}%</strong>
          </span>
        </div>
      </div>

      {/* Dual Plots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ROC Curve */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono font-semibold text-slate-700">
              ROC Curve (TPR vs FPR)
            </span>
            <span className="text-xs font-mono text-blue-700 font-bold">
              AUC = {auc.toFixed(2)}
            </span>
          </div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
            <line x1={pad.left} y1={h - pad.bottom} x2={w - pad.right} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={toX(0)} y1={toY(0)} x2={toX(1)} y2={toY(1)} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4,4" />
            <path d={toPath(rocPts)} fill="none" stroke="#2563eb" strokeWidth="2.5" />
            <circle cx={toX(cur.fpr)} cy={toY(cur.tpr)} r="5" fill="#e11d48" />
            <text x={w / 2} y={h - 6} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
              False Positive Rate (1 - Specificity)
            </text>
          </svg>
        </div>

        {/* PR Curve */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono font-semibold text-slate-700">
              Precision-Recall Curve
            </span>
            <span className="text-xs font-mono text-slate-500">
              Baseline: {skewed ? '5%' : '50%'}
            </span>
          </div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
            <line x1={pad.left} y1={h - pad.bottom} x2={w - pad.right} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
            <line
              x1={toX(0)}
              y1={toY(skewed ? 0.05 : 0.5)}
              x2={toX(1)}
              y2={toY(skewed ? 0.05 : 0.5)}
              stroke="#94a3b8"
              strokeWidth="1.2"
              strokeDasharray="4,4"
            />
            <path d={toPath(prPts)} fill="none" stroke="#059669" strokeWidth="2.5" />
            <circle cx={toX(cur.tpr)} cy={toY(cur.precision)} r="5" fill="#e11d48" />
            <text x={w / 2} y={h - 6} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
              Recall (Sensitivity)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
