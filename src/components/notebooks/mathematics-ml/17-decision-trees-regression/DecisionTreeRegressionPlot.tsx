import React, { useMemo, useState } from 'react';

interface RegPoint {
  x: number;
  y: number;
}

const TRAIN: RegPoint[] = [
  { x: 0.2, y: 0.45 }, { x: 0.6, y: 0.85 }, { x: 1.0, y: 1.05 }, { x: 1.4, y: 0.92 },
  { x: 1.8, y: 0.60 }, { x: 2.2, y: 0.15 }, { x: 2.6, y: -0.35 }, { x: 3.0, y: -0.78 },
  { x: 3.4, y: -0.95 }, { x: 3.8, y: -0.82 }, { x: 4.2, y: -0.45 }, { x: 4.6, y: 0.05 },
  { x: 5.0, y: 0.55 }, { x: 5.4, y: 0.90 },
];

const TEST: RegPoint[] = [
  { x: 0.4, y: 0.65 }, { x: 1.2, y: 0.95 }, { x: 2.0, y: 0.35 }, { x: 2.8, y: -0.55 },
  { x: 3.6, y: -0.90 }, { x: 4.4, y: -0.25 }, { x: 5.2, y: 0.72 },
];

interface RegNode {
  mean: number;
  mse: number;
  n: number;
  thresh?: number;
  left?: RegNode;
  right?: RegNode;
}

function calcMse(pts: RegPoint[]): { mean: number; mse: number } {
  if (pts.length === 0) return { mean: 0, mse: 0 };
  const mean = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const mse = pts.reduce((s, p) => s + (p.y - mean) ** 2, 0) / pts.length;
  return { mean, mse };
}

function buildRegTree(pts: RegPoint[], depth: number, maxDepth: number, alpha: number): RegNode {
  const { mean, mse } = calcMse(pts);
  if (depth >= maxDepth || pts.length < 2 || mse < 1e-6) {
    return { mean, mse, n: pts.length };
  }

  let bestRed = -1;
  let bestThresh = 0;
  let bestL: RegPoint[] = [];
  let bestR: RegPoint[] = [];

  const sorted = [...pts].sort((a, b) => a.x - b.x);
  for (let i = 0; i < sorted.length - 1; i++) {
    const thresh = (sorted[i].x + sorted[i + 1].x) / 2;
    const left = sorted.filter((p) => p.x <= thresh);
    const right = sorted.filter((p) => p.x > thresh);
    if (left.length === 0 || right.length === 0) continue;

    const red =
      mse -
      ((left.length / pts.length) * calcMse(left).mse +
        (right.length / pts.length) * calcMse(right).mse);

    if (red > bestRed) {
      bestRed = red;
      bestThresh = thresh;
      bestL = left;
      bestR = right;
    }
  }

  // Cost-complexity pruning check: only keep split if MSE reduction > alpha
  if (bestRed <= alpha) {
    return { mean, mse, n: pts.length };
  }

  return {
    mean,
    mse,
    n: pts.length,
    thresh: bestThresh,
    left: buildRegTree(bestL, depth + 1, maxDepth, alpha),
    right: buildRegTree(bestR, depth + 1, maxDepth, alpha),
  };
}

function predictReg(node: RegNode, x: number): number {
  if (!node.left || !node.right || node.thresh === undefined) return node.mean;
  return x <= node.thresh ? predictReg(node.left, x) : predictReg(node.right, x);
}

function countLeaves(node: RegNode): number {
  if (!node.left || !node.right) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

export default function DecisionTreeRegressionPlot() {
  const [maxDepth, setMaxDepth] = useState<number>(4);
  const [alpha, setAlpha] = useState<number>(0.0);

  const tree = useMemo(() => buildRegTree(TRAIN, 0, maxDepth, alpha), [maxDepth, alpha]);
  const leaves = useMemo(() => countLeaves(tree), [tree]);

  const trainMse = useMemo(
    () => TRAIN.reduce((s, p) => s + (p.y - predictReg(tree, p.x)) ** 2, 0) / TRAIN.length,
    [tree]
  );
  const testMse = useMemo(
    () => TEST.reduce((s, p) => s + (p.y - predictReg(tree, p.x)) ** 2, 0) / TEST.length,
    [tree]
  );

  const w = 480;
  const h = 230;
  const pad = { top: 20, right: 20, bottom: 32, left: 40 };
  const toX = (x: number) => pad.left + (x / 5.6) * (w - pad.left - pad.right);
  const toY = (y: number) => h - pad.bottom - ((y + 1.2) / 2.4) * (h - pad.top - pad.bottom);

  const stepPts: string[] = [];
  for (let x = 0; x <= 5.6; x += 0.05) {
    stepPts.push(`${toX(x).toFixed(1)},${toY(predictReg(tree, x)).toFixed(1)}`);
  }

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Pruning
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Regression Tree &amp; Cost-Complexity Pruning (&alpha;)
          </h3>
          <p className="text-xs text-slate-500">
            Increase &alpha; to prune weak splits and watch Leaf Count and Test MSE change.
          </p>
        </div>

        <div className="flex gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
            Leaves: <strong>{leaves}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
            Test MSE: <strong>{testMse.toFixed(3)}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">Max Depth</span>
            <span className="text-blue-700 font-bold">{maxDepth}</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={maxDepth}
            onChange={(e) => setMaxDepth(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-slate-600 font-semibold">Pruning Penalty (&alpha;)</span>
            <span className="text-emerald-700 font-bold">&alpha; = {alpha.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.15}
            step={0.01}
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto rounded-xl border border-slate-100 bg-slate-50/40">
        <line x1={pad.left} y1={toY(0)} x2={w - pad.right} y2={toY(0)} stroke="#e2e8f0" strokeWidth="1" />
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={h - pad.bottom} stroke="#cbd5e1" strokeWidth="1" />

        {/* Step prediction curve */}
        <path d={`M ${stepPts.join(' L ')}`} fill="none" stroke="#2563eb" strokeWidth="2.5" />

        {/* Train points */}
        {TRAIN.map((p, idx) => (
          <circle key={`tr-${idx}`} cx={toX(p.x)} cy={toY(p.y)} r="4" fill="#0f172a" />
        ))}

        {/* Test points */}
        {TEST.map((p, idx) => (
          <circle key={`te-${idx}`} cx={toX(p.x)} cy={toY(p.y)} r="4" fill="#e11d48" />
        ))}
      </svg>

      <div className="mt-3 flex justify-between text-xs font-mono text-slate-600">
        <span>Black: Train Points (MSE: {trainMse.toFixed(3)})</span>
        <span>Rose: Test Points (MSE: {testMse.toFixed(3)})</span>
      </div>
    </div>
  );
}
