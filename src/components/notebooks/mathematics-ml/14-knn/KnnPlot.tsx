import React, { useMemo, useState } from 'react';

interface Point {
  x: number;
  y: number;
  label: 0 | 1;
}

const DATA: Point[] = [
  { x: 1.5, y: 2.2, label: 0 },
  { x: 2.1, y: 3.1, label: 0 },
  { x: 2.8, y: 1.9, label: 0 },
  { x: 1.8, y: 4.0, label: 0 },
  { x: 3.4, y: 2.8, label: 0 },
  { x: 3.8, y: 4.2, label: 0 },
  { x: 5.2, y: 5.5, label: 1 },
  { x: 6.0, y: 4.8, label: 1 },
  { x: 5.5, y: 6.6, label: 1 },
  { x: 6.6, y: 6.1, label: 1 },
  { x: 4.6, y: 5.8, label: 1 },
  { x: 4.2, y: 3.5, label: 1 },
];

export default function KnnPlot() {
  const [k, setK] = useState<number>(3);
  const [metric, setMetric] = useState<'euclidean' | 'manhattan'>('euclidean');
  const [weighted, setWeighted] = useState<boolean>(false);
  const [query, setQuery] = useState<{ x: number; y: number }>({ x: 3.9, y: 3.8 });

  const w = 460;
  const h = 260;
  const pad = { top: 18, right: 18, bottom: 28, left: 32 };
  const minV = 0;
  const maxV = 8;

  const toX = (x: number) => pad.left + (x / maxV) * (w - pad.left - pad.right);
  const toY = (y: number) => h - pad.bottom - (y / maxV) * (h - pad.top - pad.bottom);

  const neighbors = useMemo(() => {
    const withDist = DATA.map((p, idx) => {
      const dx = Math.abs(p.x - query.x);
      const dy = Math.abs(p.y - query.y);
      const dist = metric === 'euclidean' ? Math.hypot(dx, dy) : dx + dy;
      return { ...p, idx, dist };
    });
    withDist.sort((a, b) => a.dist - b.dist);
    return withDist.slice(0, k);
  }, [query, k, metric]);

  const { score0, score1, pred } = useMemo(() => {
    let s0 = 0;
    let s1 = 0;
    for (const n of neighbors) {
      const weight = weighted ? 1 / (n.dist + 1e-4) : 1;
      if (n.label === 0) s0 += weight;
      else s1 += weight;
    }
    return { score0: s0, score1: s1, pred: s1 > s0 ? 1 : 0 };
  }, [neighbors, weighted]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * w;
    const sy = ((e.clientY - rect.top) / rect.height) * h;
    const x = Math.max(0.2, Math.min(7.8, ((sx - pad.left) / (w - pad.left - pad.right)) * maxV));
    const y = Math.max(0.2, Math.min(7.8, ((h - pad.bottom - sy) / (h - pad.top - pad.bottom)) * maxV));
    setQuery({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
  };

  const neighborIds = new Set(neighbors.map((n) => n.idx));

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive k-NN
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            k-Nearest Neighbors Explorer
          </h3>
          <p className="text-xs text-slate-500">
            Click anywhere on the plot to move the query point and see its {k} nearest neighbors.
          </p>
        </div>

        <div
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
            pred === 0
              ? 'bg-blue-50 text-blue-800 border-blue-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          Prediction: {pred === 0 ? 'Class A (Blue)' : 'Class B (Rose)'}
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4 p-4 rounded-xl bg-slate-50 border border-slate-100 items-center">
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">Neighbors (k)</span>
            <span className="text-blue-700 font-bold">k = {k}</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            step={2}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setMetric('euclidean')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              metric === 'euclidean'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            Euclidean
          </button>
          <button
            onClick={() => setMetric('manhattan')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              metric === 'manhattan'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            Manhattan
          </button>
        </div>

        <button
          onClick={() => setWeighted((v) => !v)}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
            weighted
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          {weighted ? 'Weighted (1/d): ON' : 'Uniform Voting'}
        </button>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        onClick={handleSvgClick}
        className="w-full h-auto rounded-xl border border-slate-100 bg-slate-50/40 cursor-crosshair"
      >
        {/* Integer Grid Lines */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((v) => (
          <g key={v}>
            <line
              x1={toX(v)}
              y1={pad.top}
              x2={toX(v)}
              y2={h - pad.bottom}
              stroke={v === 0 ? '#cbd5e1' : '#e2e8f0'}
              strokeWidth={v === 0 ? '1.2' : '0.8'}
            />
            <line
              x1={pad.left}
              y1={toY(v)}
              x2={w - pad.right}
              y2={toY(v)}
              stroke={v === 0 ? '#cbd5e1' : '#e2e8f0'}
              strokeWidth={v === 0 ? '1.2' : '0.8'}
            />
            <text x={toX(v)} y={h - 12} textAnchor="middle" className="text-[9px] fill-slate-400 font-mono">
              {v}
            </text>
            <text x={pad.left - 8} y={toY(v) + 3} textAnchor="end" className="text-[9px] fill-slate-400 font-mono">
              {v}
            </text>
          </g>
        ))}

        {/* Lines / Grid Paths to k nearest neighbors */}
        {neighbors.map((n) =>
          metric === 'euclidean' ? (
            <line
              key={n.idx}
              x1={toX(query.x)}
              y1={toY(query.y)}
              x2={toX(n.x)}
              y2={toY(n.y)}
              stroke="#64748b"
              strokeWidth="1.5"
              strokeDasharray="4,3"
            />
          ) : (
            <path
              key={n.idx}
              d={`M ${toX(query.x)},${toY(query.y)} L ${toX(n.x)},${toY(query.y)} L ${toX(n.x)},${toY(n.y)}`}
              fill="none"
              stroke="#d97706"
              strokeWidth="1.6"
              strokeDasharray="4,3"
            />
          )
        )}

        {/* Data points */}
        {DATA.map((p, idx) => (
          <g key={idx}>
            {neighborIds.has(idx) && (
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
              r="5.5"
              fill={p.label === 0 ? '#2563eb' : '#e11d48'}
            />
          </g>
        ))}

        {/* Query point */}
        <circle
          cx={toX(query.x)}
          cy={toY(query.y)}
          r="7"
          fill="#0f172a"
          stroke="#ffffff"
          strokeWidth="2"
        />
      </svg>

      <div className="mt-3 flex justify-between text-xs font-mono text-slate-600">
        <span>Blue Vote: {score0.toFixed(2)}</span>
        <span>Rose Vote: {score1.toFixed(2)}</span>
      </div>
    </div>
  );
}
