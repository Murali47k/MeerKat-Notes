import React, { useMemo, useState } from 'react';

type KernelType = 'linear' | 'poly' | 'rbf';
type DatasetType = 'circles' | 'xor';

interface Point {
  x: number;
  y: number;
  label: 1 | -1;
}

function getDataset(kind: DatasetType): Point[] {
  const pts: Point[] = [];
  if (kind === 'circles') {
    for (let i = 0; i < 14; i++) {
      const a = (2 * Math.PI * i) / 14;
      pts.push({ x: 0.42 * Math.cos(a), y: 0.42 * Math.sin(a), label: 1 });
    }
    for (let i = 0; i < 18; i++) {
      const a = (2 * Math.PI * i) / 18 + 0.15;
      pts.push({ x: 0.95 * Math.cos(a), y: 0.95 * Math.sin(a), label: -1 });
    }
  } else {
    const coords: [number, number, 1 | -1][] = [
      [0.6, 0.6, 1], [0.85, 0.45, 1], [0.4, 0.85, 1], [0.75, 0.85, 1],
      [-0.6, -0.6, 1], [-0.85, -0.45, 1], [-0.4, -0.85, 1], [-0.75, -0.85, 1],
      [-0.6, 0.6, -1], [-0.85, 0.45, -1], [-0.4, 0.85, -1], [-0.75, 0.85, -1],
      [0.6, -0.6, -1], [0.85, -0.45, -1], [0.4, -0.85, -1], [0.75, -0.85, -1],
    ];
    for (const [x, y, label] of coords) pts.push({ x, y, label });
  }
  return pts;
}

function kernelFn(a: Point, b: { x: number; y: number }, kind: KernelType, gamma: number): number {
  const dot = a.x * b.x + a.y * b.y;
  if (kind === 'linear') return dot;
  if (kind === 'poly') return Math.pow(dot + 0.5, 2);
  const d2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  return Math.exp(-gamma * d2);
}

// Dual coordinate ascent for kernel SVM
function trainKernelSvm(points: Point[], kind: KernelType, gamma: number) {
  const n = points.length;
  const alphas = new Array(n).fill(0);
  let b = 0;
  const C = 3.0;

  for (let iter = 0; iter < 35; iter++) {
    for (let i = 0; i < n; i++) {
      let sum = b;
      for (let j = 0; j < n; j++) {
        sum += alphas[j] * points[j].label * kernelFn(points[j], points[i], kind, gamma);
      }
      const margin = points[i].label * sum;
      if (margin < 1) {
        alphas[i] = Math.min(C, alphas[i] + 0.15);
        b += 0.05 * points[i].label;
      }
    }
  }

  const predict = (x: number, y: number) => {
    let s = b;
    for (let j = 0; j < n; j++) {
      if (alphas[j] > 0) {
        s += alphas[j] * points[j].label * kernelFn(points[j], { x, y }, kind, gamma);
      }
    }
    return s;
  };

  return predict;
}

export default function KernelTrickPlot() {
  const [dataset, setDataset] = useState<DatasetType>('circles');
  const [kernel, setKernel] = useState<KernelType>('rbf');
  const [gamma, setGamma] = useState<number>(2.5);

  const points = useMemo(() => getDataset(dataset), [dataset]);
  const predict = useMemo(
    () => trainKernelSvm(points, kernel, gamma),
    [points, kernel, gamma]
  );

  const accuracy = useMemo(() => {
    let correct = 0;
    for (const p of points) {
      const pred = predict(p.x, p.y) >= 0 ? 1 : -1;
      if (pred === p.label) correct++;
    }
    return (correct / points.length) * 100;
  }, [points, predict]);

  const size = 280;
  const gridN = 28;
  const cellSize = size / gridN;

  const cells = useMemo(() => {
    const list: { gx: number; gy: number; pos: boolean }[] = [];
    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        const x = -1.25 + (2.5 * (c + 0.5)) / gridN;
        const y = 1.25 - (2.5 * (r + 0.5)) / gridN;
        list.push({ gx: c * cellSize, gy: r * cellSize, pos: predict(x, y) >= 0 });
      }
    }
    return list;
  }, [predict, cellSize]);

  const toSvg = (v: number, invert = false) => {
    const norm = (v + 1.25) / 2.5;
    return (invert ? 1 - norm : norm) * size;
  };

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Kernels
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            How Kernels Shape the Decision Boundary
          </h3>
          <p className="text-xs text-slate-500">
            Compare Linear, Polynomial, and RBF kernels on non-linearly separable data.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setDataset('circles')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              dataset === 'circles'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Circles
          </button>
          <button
            onClick={() => setDataset('xor')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              dataset === 'xor'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            XOR
          </button>
        </div>
      </div>

      {/* Kernel Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 my-4">
        <div className="flex gap-2">
          {(
            [
              ['linear', 'Linear'],
              ['poly', 'Polynomial (d=2)'],
              ['rbf', 'RBF (Gaussian)'],
            ] as [KernelType, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setKernel(k)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                kernel === k
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
          Accuracy: <strong>{accuracy.toFixed(0)}%</strong>
        </div>
      </div>

      {kernel === 'rbf' && (
        <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">
              RBF &gamma; (Low = Smooth, High = Tight Islands)
            </span>
            <span className="text-blue-700 font-bold">&gamma; = {gamma.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={8.0}
            step={0.5}
            value={gamma}
            onChange={(e) => setGamma(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      )}

      <div className="flex justify-center">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-72 h-72 rounded-xl border border-slate-200 overflow-hidden">
          {cells.map((c, idx) => (
            <rect
              key={idx}
              x={c.gx}
              y={c.gy}
              width={cellSize + 0.5}
              height={cellSize + 0.5}
              fill={c.pos ? '#dbeafe' : '#ffe4e6'}
            />
          ))}
          {points.map((p, idx) => (
            <circle
              key={idx}
              cx={toSvg(p.x)}
              cy={toSvg(p.y, true)}
              r="5"
              fill={p.label === 1 ? '#2563eb' : '#e11d48'}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
