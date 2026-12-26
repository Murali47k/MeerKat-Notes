import React, { useMemo, useState } from 'react';

interface Point {
  x1: number;
  x2: number;
  label: 0 | 1 | 2;
}

// 3-class 2D dataset with interleaved regions so the tree grows to depth 3
const DATA: Point[] = [
  // Class 0 (Blue)
  { x1: 1.0, x2: 1.4, label: 0 }, { x1: 1.6, x2: 2.2, label: 0 }, { x1: 2.3, x2: 1.3, label: 0 },
  { x1: 1.4, x2: 3.1, label: 0 }, { x1: 2.9, x2: 2.6, label: 0 }, { x1: 3.5, x2: 1.7, label: 0 },
  { x1: 4.5, x2: 3.4, label: 0 }, { x1: 3.1, x2: 4.0, label: 0 },
  // Class 1 (Rose)
  { x1: 1.5, x2: 5.2, label: 1 }, { x1: 2.4, x2: 6.1, label: 1 }, { x1: 3.4, x2: 5.1, label: 1 },
  { x1: 2.0, x2: 4.3, label: 1 }, { x1: 4.4, x2: 6.2, label: 1 }, { x1: 3.8, x2: 3.6, label: 1 },
  { x1: 5.2, x2: 5.8, label: 1 }, { x1: 2.2, x2: 2.9, label: 1 },
  // Class 2 (Emerald)
  { x1: 5.5, x2: 2.0, label: 2 }, { x1: 6.2, x2: 3.2, label: 2 }, { x1: 5.8, x2: 4.6, label: 2 },
  { x1: 6.8, x2: 5.5, label: 2 }, { x1: 4.8, x2: 2.4, label: 2 }, { x1: 6.5, x2: 1.6, label: 2 },
  { x1: 4.1, x2: 4.7, label: 2 }, { x1: 6.6, x2: 4.0, label: 2 },
];

type Criterion = 'entropy' | 'gini';

interface TreeNode {
  id: string;
  depth: number;
  counts: [number, number, number];
  impurity: number;
  gain: number;
  feature?: 'x1' | 'x2';
  threshold?: number;
  predictedClass: 0 | 1 | 2;
  left?: TreeNode;
  right?: TreeNode;
}

function getCounts(pts: Point[]): [number, number, number] {
  const c: [number, number, number] = [0, 0, 0];
  for (const p of pts) c[p.label]++;
  return c;
}

function calcImpurity(counts: [number, number, number], criterion: Criterion): number {
  const total = counts[0] + counts[1] + counts[2];
  if (total === 0) return 0;
  if (criterion === 'gini') {
    let sumSq = 0;
    for (const c of counts) sumSq += (c / total) ** 2;
    return 1 - sumSq;
  }
  let ent = 0;
  for (const c of counts) {
    if (c > 0) {
      const p = c / total;
      ent -= p * Math.log2(p);
    }
  }
  return ent;
}

function buildTree(pts: Point[], depth: number, maxDepth: number, criterion: Criterion, id = '0'): TreeNode {
  const counts = getCounts(pts);
  const impurity = calcImpurity(counts, criterion);
  const predictedClass = (counts.indexOf(Math.max(...counts)) as 0 | 1 | 2);

  if (depth >= maxDepth || impurity === 0 || pts.length < 2) {
    return { id, depth, counts, impurity, gain: 0, predictedClass };
  }

  let bestGain = -1;
  let bestFeature: 'x1' | 'x2' = 'x1';
  let bestThresh = 0;
  let bestLeft: Point[] = [];
  let bestRight: Point[] = [];

  for (const feat of ['x1', 'x2'] as const) {
    const vals = Array.from(new Set(pts.map((p) => p[feat]))).sort((a, b) => a - b);
    for (let i = 0; i < vals.length - 1; i++) {
      const thresh = (vals[i] + vals[i + 1]) / 2;
      const left = pts.filter((p) => p[feat] <= thresh);
      const right = pts.filter((p) => p[feat] > thresh);
      if (left.length === 0 || right.length === 0) continue;

      const wLeft = left.length / pts.length;
      const wRight = right.length / pts.length;
      const gain =
        impurity -
        (wLeft * calcImpurity(getCounts(left), criterion) +
          wRight * calcImpurity(getCounts(right), criterion));

      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = feat;
        bestThresh = thresh;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestGain <= 1e-6) {
    return { id, depth, counts, impurity, gain: 0, predictedClass };
  }

  return {
    id,
    depth,
    counts,
    impurity,
    gain: bestGain,
    feature: bestFeature,
    threshold: bestThresh,
    predictedClass,
    left: buildTree(bestLeft, depth + 1, maxDepth, criterion, `${id}L`),
    right: buildTree(bestRight, depth + 1, maxDepth, criterion, `${id}R`),
  };
}

function predictTree(node: TreeNode, x1: number, x2: number, visibleDepth: number): 0 | 1 | 2 {
  if (!node.left || !node.right || node.depth >= visibleDepth || !node.feature || node.threshold === undefined) {
    return node.predictedClass;
  }
  return (node.feature === 'x1' ? x1 : x2) <= node.threshold
    ? predictTree(node.left, x1, x2, visibleDepth)
    : predictTree(node.right, x1, x2, visibleDepth);
}

const CLASS_COLORS = ['#2563eb', '#e11d48', '#059669'];
const REGION_COLORS = ['#bfdbfe', '#fecdd3', '#a7f3d0'];
const CLASS_NAMES = ['Class A', 'Class B', 'Class C'];

function NodeBox({ node, visibleDepth, criterion }: { node: TreeNode; visibleDepth: number; criterion: Criterion }) {
  const isExpanded = node.depth < visibleDepth && node.left && node.right;
  const impLabel = criterion === 'entropy' ? 'H' : 'Gini';

  return (
    <div className="flex flex-col items-center">
      <div
        className={`rounded-xl border px-2 py-1.5 text-center shadow-2xs min-w-[92px] ${
          isExpanded ? 'bg-white border-slate-300' : 'bg-slate-50 border-blue-300'
        }`}
      >
        <div className="text-[10px] font-mono font-bold text-slate-900 whitespace-nowrap">
          {isExpanded ? `${node.feature} <= ${node.threshold?.toFixed(2)}` : CLASS_NAMES[node.predictedClass]}
        </div>
        <div className="text-[9px] font-mono text-slate-500 mt-0.5">
          [{node.counts.join(', ')}]
        </div>
        <div className="flex items-center justify-center gap-1 mt-1">
          <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-slate-100 text-slate-700">
            {impLabel}: {node.impurity.toFixed(2)}
          </span>
          {isExpanded && (
            <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
              IG: {node.gain.toFixed(2)}
            </span>
          )}
        </div>
      </div>

      {isExpanded && node.left && node.right && (
        <div className="flex flex-col items-center">
          {/* Vertical stem down from parent */}
          <div className="w-px h-3 bg-slate-300" />
          {/* Children row with horizontal connector bar */}
          <div className="flex items-start">
            <div className="flex flex-col items-center pr-1.5 relative">
              <div className="w-1/2 h-px bg-slate-300 self-end" />
              <div className="w-px h-3 bg-slate-300" />
              <NodeBox node={node.left} visibleDepth={visibleDepth} criterion={criterion} />
            </div>
            <div className="flex flex-col items-center pl-1.5 relative">
              <div className="w-1/2 h-px bg-slate-300 self-start" />
              <div className="w-px h-3 bg-slate-300" />
              <NodeBox node={node.right} visibleDepth={visibleDepth} criterion={criterion} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DecisionTreeClassifierPlot() {
  const [criterion, setCriterion] = useState<Criterion>('entropy');
  const [visibleDepth, setVisibleDepth] = useState<number>(1);

  const tree = useMemo(() => buildTree(DATA, 0, 3, criterion), [criterion]);

  const size = 240;
  const gridN = 24;
  const cell = size / gridN;
  const cells = useMemo(() => {
    const out: { gx: number; gy: number; cls: 0 | 1 | 2 }[] = [];
    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        const x1 = 0.5 + (7.0 * (c + 0.5)) / gridN;
        const x2 = 7.5 - (7.0 * (r + 0.5)) / gridN;
        out.push({ gx: c * cell, gy: r * cell, cls: predictTree(tree, x1, x2, visibleDepth) });
      }
    }
    return out;
  }, [tree, visibleDepth, cell]);

  const toSvg = (v: number, invert = false) => {
    const norm = (v - 0.5) / 7.0;
    return (invert ? 1 - norm : norm) * size;
  };

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Tree Builder
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            3-Class Decision Tree (Max Depth 3)
          </h3>
          <p className="text-xs text-slate-500">
            Click &quot;Next Depth&quot; to grow the tree one level at a time and inspect Information Gain (IG) at each node.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setCriterion('entropy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              criterion === 'entropy' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Entropy
          </button>
          <button
            onClick={() => setCriterion('gini')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              criterion === 'gini' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Gini Impurity
          </button>
        </div>
      </div>

      {/* Step Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 my-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
        <div className="text-xs font-mono text-slate-700">
          Current Depth: <strong className="text-blue-700">{visibleDepth}</strong> / 3
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setVisibleDepth(0)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Reset (Depth 0)
          </button>
          <button
            disabled={visibleDepth >= 3}
            onClick={() => setVisibleDepth((d) => Math.min(3, d + 1))}
            className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
          >
            Next Depth →
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6 items-center">
        <div className="w-full overflow-x-auto pb-2 flex justify-center">
          <NodeBox node={tree} visibleDepth={visibleDepth} criterion={criterion} />
        </div>

        <div className="w-full pt-5 border-t border-slate-100 flex flex-col items-center">
          <p className="text-xs font-mono font-semibold text-slate-600 mb-2">
            2D Decision Regions (Depth {visibleDepth})
          </p>
          <svg viewBox={`0 0 ${size} ${size}`} className="w-64 h-64 rounded-xl border border-slate-200 overflow-hidden">
            {cells.map((c, idx) => (
              <rect key={idx} x={c.gx} y={c.gy} width={cell + 0.5} height={cell + 0.5} fill={REGION_COLORS[c.cls]} />
            ))}
            {DATA.map((p, idx) => (
              <circle
                key={idx}
                cx={toSvg(p.x1)}
                cy={toSvg(p.x2, true)}
                r="4.5"
                fill={CLASS_COLORS[p.label]}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
