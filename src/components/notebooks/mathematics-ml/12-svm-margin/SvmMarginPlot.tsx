import React, { useMemo, useState } from 'react';

interface Point {
  x: number;
  y: number;
  label: 1 | -1;
}

const BASE_POINTS: Point[] = [
  { x: 1.5, y: 2.0, label: 1 },
  { x: 2.0, y: 3.5, label: 1 },
  { x: 2.8, y: 1.8, label: 1 },
  { x: 1.2, y: 3.2, label: 1 },
  { x: 3.0, y: 3.0, label: 1 },
  { x: 5.5, y: 5.8, label: -1 },
  { x: 6.2, y: 4.5, label: -1 },
  { x: 5.0, y: 6.8, label: -1 },
  { x: 6.8, y: 6.0, label: -1 },
  { x: 4.8, y: 5.2, label: -1 },
];

const OUTLIER: Point = { x: 4.2, y: 4.3, label: 1 };

// Simple subgradient descent for linear SVM: min 0.5||w||^2 + C * sum(max(0, 1 - y(wx+b)))
function trainLinearSvm(points: Point[], C: number) {
  let w1 = -0.5;
  let w2 = -0.5;
  let b = 4.0;
  const lr = 0.01;

  for (let epoch = 0; epoch < 800; epoch++) {
    let dw1 = w1;
    let dw2 = w2;
    let db = 0;

    for (const p of points) {
      const margin = p.label * (w1 * p.x + w2 * p.y + b);
      if (margin < 1) {
        dw1 -= C * p.label * p.x;
        dw2 -= C * p.label * p.y;
        db -= C * p.label;
      }
    }

    const step = lr / (1 + 0.005 * epoch);
    w1 -= step * (dw1 / points.length);
    w2 -= step * (dw2 / points.length);
    b -= step * (db / points.length);
  }

  const norm = Math.sqrt(w1 * w1 + w2 * w2) || 1e-6;
  const marginWidth = 2 / norm;
  return { w1, w2, b, marginWidth };
}

export default function SvmMarginPlot() {
  const [cVal, setCVal] = useState<number>(2.0);
  const [withOutlier, setWithOutlier] = useState<boolean>(false);

  const points = useMemo(
    () => (withOutlier ? [...BASE_POINTS, OUTLIER] : BASE_POINTS),
    [withOutlier]
  );

  const { w1, w2, b, marginWidth } = useMemo(
    () => trainLinearSvm(points, cVal),
    [points, cVal]
  );

  const w = 480;
  const h = 280;
  const pad = { top: 20, right: 20, bottom: 30, left: 36 };
  const minV = 0;
  const maxV = 8;

  const toX = (x: number) => pad.left + ((x - minV) / (maxV - minV)) * (w - pad.left - pad.right);
  const toY = (y: number) => h - pad.bottom - ((y - minV) / (maxV - minV)) * (h - pad.top - pad.bottom);

  // Line y = (-w1*x - b + offset) / w2
  const lineY = (x: number, offset: number) => {
    const safeW2 = Math.abs(w2) < 1e-4 ? -1e-4 : w2;
    return (-w1 * x - b + offset) / safeW2;
  };

  const supportVectors = points.filter(
    (p) => p.label * (w1 * p.x + w2 * p.y + b) <= 1.12
  );

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Margin
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            SVM Maximum Margin &amp; Soft Margin (C)
          </h3>
          <p className="text-xs text-slate-500">
            Ringed points are Support Vectors. Adjust C or add an outlier to see how the street adapts.
          </p>
        </div>

        <button
          onClick={() => setWithOutlier((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer shrink-0 ${
            withOutlier
              ? 'bg-amber-50 text-amber-800 border-amber-300'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
          }`}
        >
          {withOutlier ? 'Remove Outlier' : '+ Add Outlier'}
        </button>
      </div>

      {/* Controls & Live Readout */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4 p-4 rounded-xl bg-slate-50 border border-slate-100 items-center">
        <div className="sm:col-span-2">
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-600 font-semibold">
              Regularisation C (Low = Wide Street, High = Strict)
            </span>
            <span className="text-blue-700 font-bold">C = {cVal.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={10.0}
            step={0.2}
            value={cVal}
            onChange={(e) => setCVal(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
        <div className="flex sm:flex-col justify-between sm:items-end gap-1 text-xs font-mono">
          <span className="text-slate-600">
            Margin Width: <strong className="text-blue-700">{marginWidth.toFixed(2)}</strong>
          </span>
          <span className="text-slate-600">
            Support Vectors: <strong className="text-slate-900">{supportVectors.length}</strong>
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto rounded-xl border border-slate-100 bg-slate-50/40">
        <defs>
          <clipPath id="svm-clip">
            <rect x={pad.left} y={pad.top} width={w - pad.left - pad.right} height={h - pad.top - pad.bottom} />
          </clipPath>
        </defs>

        <line x1={pad.left} y1={h - pad.bottom} x2={w - pad.right} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />

        <g clipPath="url(#svm-clip)">
          {/* Margin gutters */}
          <line
            x1={toX(minV)}
            y1={toY(lineY(minV, 1))}
            x2={toX(maxV)}
            y2={toY(lineY(maxV, 1))}
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="5,4"
          />
          <line
            x1={toX(minV)}
            y1={toY(lineY(minV, -1))}
            x2={toX(maxV)}
            y2={toY(lineY(maxV, -1))}
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="5,4"
          />

          {/* Decision boundary */}
          <line
            x1={toX(minV)}
            y1={toY(lineY(minV, 0))}
            x2={toX(maxV)}
            y2={toY(lineY(maxV, 0))}
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Data points */}
          {points.map((p, idx) => {
            const isSV = p.label * (w1 * p.x + w2 * p.y + b) <= 1.12;
            return (
              <g key={idx}>
                {isSV && (
                  <circle
                    cx={toX(p.x)}
                    cy={toY(p.y)}
                    r="9"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={toX(p.x)}
                  cy={toY(p.y)}
                  r="5"
                  fill={p.label === 1 ? '#2563eb' : '#e11d48'}
                />
              </g>
            );
          })}
        </g>

        <text x={w / 2} y={h - 8} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
          Feature x1
        </text>
      </svg>
    </div>
  );
}
