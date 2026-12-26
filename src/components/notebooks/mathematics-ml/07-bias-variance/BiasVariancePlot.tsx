import React, { useMemo, useState } from 'react';

// Deterministic PRNG (Mulberry32) so resampling is reproducible and crisp
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Box-Muller Gaussian sample
function sampleNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

// True underlying function on [-1, 1]
function trueFn(x: number): number {
  return Math.sin(Math.PI * x);
}

// Solve linear system A * w = b via Gaussian elimination with partial pivoting
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) {
        pivot = row;
      }
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];

    const diag = Math.abs(M[col][col]) < 1e-10 ? 1e-10 : M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= diag;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = M[row][col];
      for (let j = col; j <= n; j++) {
        M[row][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

// Fit polynomial of given degree with tiny ridge jitter for numerical stability
function fitPolynomial(xs: number[], ys: number[], degree: number): number[] {
  const d = degree + 1;
  const XtX = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty = Array(d).fill(0);

  for (let i = 0; i < xs.length; i++) {
    const powers = [1];
    for (let p = 1; p < d; p++) powers.push(powers[p - 1] * xs[i]);

    for (let r = 0; r < d; r++) {
      Xty[r] += powers[r] * ys[i];
      for (let c = 0; c < d; c++) {
        XtX[r][c] += powers[r] * powers[c];
      }
    }
  }

  for (let r = 1; r < d; r++) {
    XtX[r][r] += 1e-6;
  }

  return solveLinearSystem(XtX, Xty);
}

function evalPolynomial(coeffs: number[], x: number): number {
  let val = 0;
  let xp = 1;
  for (let i = 0; i < coeffs.length; i++) {
    val += coeffs[i] * xp;
    xp *= x;
  }
  return val;
}

const GRID_X = Array.from({ length: 41 }, (_, i) => -1 + (2 * i) / 40);
const NUM_DATASETS = 10;
const SAMPLES_PER_SET = 12;

export default function BiasVariancePlot() {
  const [degree, setDegree] = useState<number>(3);
  const [noise, setNoise] = useState<number>(0.25);
  const [seed, setSeed] = useState<number>(42);

  const { datasets, curvesByDegree, avgCurve, metricsByDegree } = useMemo(() => {
    const rng = createRng(seed);
    const sets: { xs: number[]; ys: number[] }[] = [];

    for (let s = 0; s < NUM_DATASETS; s++) {
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < SAMPLES_PER_SET; i++) {
        // Spread points across [-0.95, 0.95] with slight jitter
        const x = -0.92 + (1.84 * i) / (SAMPLES_PER_SET - 1) + (rng() - 0.5) * 0.1;
        const clampedX = Math.max(-0.98, Math.min(0.98, x));
        xs.push(clampedX);
        ys.push(trueFn(clampedX) + noise * sampleNormal(rng));
      }
      sets.push({ xs, ys });
    }

    const metrics: {
      degree: number;
      bias2: number;
      variance: number;
      noise2: number;
      total: number;
    }[] = [];
    const allCurves: Record<number, number[][]> = {};
    const allAvg: Record<number, number[]> = {};

    for (let deg = 1; deg <= 9; deg++) {
      const preds = sets.map((set) => {
        const coeffs = fitPolynomial(set.xs, set.ys, deg);
        return GRID_X.map((gx) => evalPolynomial(coeffs, gx));
      });
      allCurves[deg] = preds;

      const avg = GRID_X.map((_, idx) => {
        let sum = 0;
        for (let s = 0; s < NUM_DATASETS; s++) sum += preds[s][idx];
        return sum / NUM_DATASETS;
      });
      allAvg[deg] = avg;

      let bias2Sum = 0;
      let varSum = 0;
      for (let idx = 0; idx < GRID_X.length; idx++) {
        const truth = trueFn(GRID_X[idx]);
        bias2Sum += Math.pow(avg[idx] - truth, 2);
        let v = 0;
        for (let s = 0; s < NUM_DATASETS; s++) {
          v += Math.pow(preds[s][idx] - avg[idx], 2);
        }
        varSum += v / NUM_DATASETS;
      }

      const bias2 = bias2Sum / GRID_X.length;
      const variance = Math.min(2.5, varSum / GRID_X.length);
      const noise2 = noise * noise;
      metrics.push({
        degree: deg,
        bias2,
        variance,
        noise2,
        total: bias2 + variance + noise2,
      });
    }

    return {
      datasets: sets,
      curvesByDegree: allCurves[degree],
      avgCurve: allAvg[degree],
      metricsByDegree: metrics,
    };
  }, [degree, noise, seed]);

  const currentMetric = metricsByDegree[degree - 1];
  const bestDegree = metricsByDegree.reduce((best, cur) =>
    cur.total < best.total ? cur : best
  ).degree;

  const regime =
    degree < Math.max(2, bestDegree - 1)
      ? { label: 'Underfitting (High Bias)', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
      : degree > bestDegree + 1
        ? { label: 'Overfitting (High Variance)', cls: 'bg-rose-50 text-rose-800 border-rose-200' }
        : { label: 'Sweet Spot (Balanced)', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };

  // Left SVG dimensions
  const w1 = 360;
  const h1 = 230;
  const p1 = { top: 18, right: 16, bottom: 32, left: 36 };
  const toX1 = (x: number) => p1.left + ((x + 1) / 2) * (w1 - p1.left - p1.right);
  const toY1 = (y: number) =>
    h1 - p1.bottom - ((Math.max(-2.2, Math.min(2.2, y)) + 2.2) / 4.4) * (h1 - p1.top - p1.bottom);

  // Right SVG dimensions
  const w2 = 360;
  const h2 = 230;
  const p2 = { top: 18, right: 18, bottom: 32, left: 40 };
  const maxErr = Math.max(
    1.2,
    ...metricsByDegree.map((m) => Math.min(2.5, m.total))
  );
  const toX2 = (deg: number) => p2.left + ((deg - 1) / 8) * (w2 - p2.left - p2.right);
  const toY2 = (err: number) =>
    h2 - p2.bottom - (Math.min(maxErr, err) / maxErr) * (h2 - p2.top - p2.bottom);

  const buildPath = (ys: number[], mapX: (i: number) => number, mapY: (y: number) => number) =>
    'M ' + ys.map((y, i) => `${mapX(i).toFixed(1)},${mapY(y).toFixed(1)}`).join(' L ');

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Simulation
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Bias–Variance Tradeoff Explorer
          </h3>
          <p className="text-xs text-slate-500">
            Increase polynomial degree to watch Bias drop while Variance explodes across random samples.
          </p>
        </div>
        <span className={`text-xs font-mono font-semibold px-3 py-1 rounded-full border shrink-0 self-start sm:self-center ${regime.cls}`}>
          {regime.label}
        </span>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-5 p-4 rounded-xl bg-slate-50 border border-slate-100">
        <div>
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-600 font-semibold">Model Complexity (Degree)</span>
            <span className="text-blue-700 font-bold">d = {degree}</span>
          </div>
          <input
            type="range"
            min={1}
            max={9}
            step={1}
            value={degree}
            onChange={(e) => setDegree(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-0.5">
            <span>Simple (1)</span>
            <span>Complex (9)</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-600 font-semibold">Data Noise (σ)</span>
            <span className="text-blue-700 font-bold">{noise.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.5}
            step={0.05}
            value={noise}
            onChange={(e) => setNoise(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-0.5">
            <span>Clean (0.10)</span>
            <span>Noisy (0.50)</span>
          </div>
        </div>

        <div className="flex items-center sm:justify-end">
          <button
            onClick={() => setSeed((s) => s + 17)}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-xs font-mono font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
          >
            ↻ Resample 10 Datasets
          </button>
        </div>
      </div>

      {/* Dual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Sample Fits */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
          <p className="text-xs font-mono font-semibold text-slate-700 mb-2">
            10 Random Training Fits (Degree {degree})
          </p>
          <svg viewBox={`0 0 ${w1} ${h1}`} className="w-full h-auto">
            <line x1={p1.left} y1={toY1(0)} x2={w1 - p1.right} y2={toY1(0)} stroke="#e2e8f0" strokeWidth="1" />
            <line x1={toX1(0)} y1={p1.top} x2={toX1(0)} y2={h1 - p1.bottom} stroke="#e2e8f0" strokeWidth="1" />

            {/* Individual sample fits (Variance) */}
            {curvesByDegree.map((curve, idx) => (
              <path
                key={idx}
                d={buildPath(curve, (i) => toX1(GRID_X[i]), toY1)}
                fill="none"
                stroke="#93c5fd"
                strokeWidth="1.2"
                opacity="0.7"
              />
            ))}

            {/* True function */}
            <path
              d={buildPath(GRID_X.map(trueFn), (i) => toX1(GRID_X[i]), toY1)}
              fill="none"
              stroke="#0f172a"
              strokeWidth="2"
              strokeDasharray="4,4"
            />

            {/* Average prediction */}
            <path
              d={buildPath(avgCurve, (i) => toX1(GRID_X[i]), toY1)}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
            />

            {/* First dataset points */}
            {datasets[0].xs.map((x, i) => (
              <circle
                key={i}
                cx={toX1(x)}
                cy={toY1(datasets[0].ys[i])}
                r="2.8"
                fill="#1e293b"
                opacity="0.75"
              />
            ))}

            <text x={w1 / 2} y={h1 - 8} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
              x
            </text>
          </svg>
          <div className="flex flex-wrap gap-3 mt-2 text-[11px] font-mono text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-slate-900 inline-block"></span>
              True f(x)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-blue-600 inline-block"></span>
              Avg Fit (Bias gap)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-blue-300 inline-block"></span>
              10 Fits (Variance spread)
            </span>
          </div>
        </div>

        {/* Right Panel: Error Curves */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
          <p className="text-xs font-mono font-semibold text-slate-700 mb-2">
            Error Decomposition vs Complexity
          </p>
          <svg viewBox={`0 0 ${w2} ${h2}`} className="w-full h-auto">
            <line x1={p2.left} y1={h2 - p2.bottom} x2={w2 - p2.right} y2={h2 - p2.bottom} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={p2.left} y1={p2.top} x2={p2.left} y2={h2 - p2.bottom} stroke="#cbd5e1" strokeWidth="1" />

            {/* Irreducible noise */}
            <line
              x1={p2.left}
              y1={toY2(currentMetric.noise2)}
              x2={w2 - p2.right}
              y2={toY2(currentMetric.noise2)}
              stroke="#94a3b8"
              strokeWidth="1.5"
              strokeDasharray="4,4"
            />

            {/* Bias^2 */}
            <path
              d={buildPath(metricsByDegree.map((m) => m.bias2), (i) => toX2(i + 1), toY2)}
              fill="none"
              stroke="#d97706"
              strokeWidth="2"
            />

            {/* Variance */}
            <path
              d={buildPath(metricsByDegree.map((m) => m.variance), (i) => toX2(i + 1), toY2)}
              fill="none"
              stroke="#e11d48"
              strokeWidth="2"
            />

            {/* Total Error */}
            <path
              d={buildPath(metricsByDegree.map((m) => m.total), (i) => toX2(i + 1), toY2)}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
            />

            {/* Current degree marker */}
            <line
              x1={toX2(degree)}
              y1={p2.top}
              x2={toX2(degree)}
              y2={h2 - p2.bottom}
              stroke="#1e293b"
              strokeWidth="1.5"
              strokeDasharray="3,3"
            />
            <circle cx={toX2(degree)} cy={toY2(currentMetric.total)} r="4" fill="#2563eb" />
            <circle cx={toX2(degree)} cy={toY2(currentMetric.bias2)} r="3.5" fill="#d97706" />
            <circle cx={toX2(degree)} cy={toY2(currentMetric.variance)} r="3.5" fill="#e11d48" />

            {[1, 3, 5, 7, 9].map((d) => (
              <text key={d} x={toX2(d)} y={h2 - 12} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
                {d}
              </text>
            ))}
            <text x={w2 / 2} y={h2 - 2} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
              Polynomial Degree
            </text>
          </svg>
          <div className="flex flex-wrap gap-3 mt-2 text-[11px] font-mono text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block"></span>
              Bias² ({currentMetric.bias2.toFixed(2)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block"></span>
              Variance ({currentMetric.variance.toFixed(2)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
              Total ({currentMetric.total.toFixed(2)})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
