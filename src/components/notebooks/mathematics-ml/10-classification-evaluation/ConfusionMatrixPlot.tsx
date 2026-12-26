import React, { useState } from 'react';

type MetricKey = 'accuracy' | 'precision' | 'recall' | 'f1';

export default function ConfusionMatrixPlot() {
  const [tp, setTp] = useState<number>(40);
  const [fp, setFp] = useState<number>(10);
  const [fn, setFn] = useState<number>(5);
  const [tn, setTn] = useState<number>(45);
  const [activeMetric, setActiveMetric] = useState<MetricKey>('precision');

  const total = tp + fp + fn + tn;
  const accuracy = total > 0 ? (tp + tn) / total : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  const isHighlighted = (cell: 'tp' | 'fp' | 'fn' | 'tn') => {
    if (activeMetric === 'precision') return cell === 'tp' || cell === 'fp';
    if (activeMetric === 'recall') return cell === 'tp' || cell === 'fn';
    if (activeMetric === 'accuracy') return true;
    if (activeMetric === 'f1') return cell === 'tp' || cell === 'fp' || cell === 'fn';
    return false;
  };

  const cellStyle = (cell: 'tp' | 'fp' | 'fn' | 'tn') => {
    const lit = isHighlighted(cell);
    if (!lit) return 'border-slate-200 bg-slate-50/70 text-slate-400 opacity-60';
    if (cell === 'tp' || cell === 'tn') {
      return 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
    }
    return 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-200';
  };

  const metricInfo: Record<
    MetricKey,
    { label: string; value: number; formula: string; detail: string }
  > = {
    accuracy: {
      label: 'Accuracy',
      value: accuracy,
      formula: `(TP + TN) / Total = (${tp} + ${tn}) / ${total}`,
      detail: 'Fraction of all predictions that were correct.',
    },
    precision: {
      label: 'Precision',
      value: precision,
      formula: `TP / (TP + FP) = ${tp} / (${tp} + ${fp})`,
      detail: 'Of everything predicted Positive, how many were actually Positive?',
    },
    recall: {
      label: 'Recall',
      value: recall,
      formula: `TP / (TP + FN) = ${tp} / (${tp} + ${fn})`,
      detail: 'Of all actual Positives, how many did the model catch?',
    },
    f1: {
      label: 'F1-Score',
      value: f1,
      formula: `2 * (P * R) / (P + R)`,
      detail: 'Harmonic mean of Precision and Recall.',
    },
  };

  const current = metricInfo[activeMetric];

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Matrix
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Confusion Matrix Explorer
          </h3>
          <p className="text-xs text-slate-500">
            Click a metric button to highlight which cells it uses and see the live calculation.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setTp(40);
              setFp(10);
              setFn(5);
              setTn(45);
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Balanced
          </button>
          <button
            onClick={() => {
              setTp(2);
              setFp(1);
              setFn(8);
              setTn(989);
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Skewed (1% Pos)
          </button>
        </div>
      </div>

      {/* Metric Selector Buttons */}
      <div className="flex flex-wrap gap-2 my-5">
        {(
          [
            ['precision', 'Precision'],
            ['recall', 'Recall'],
            ['accuracy', 'Accuracy'],
            ['f1', 'F1-Score'],
          ] as [MetricKey, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveMetric(key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer ${
              activeMetric === key
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* 2x2 Confusion Matrix */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono mb-2 text-slate-500">
            <div></div>
            <div className="font-semibold text-slate-700">Pred: Positive</div>
            <div className="font-semibold text-slate-700">Pred: Negative</div>
          </div>

          <div className="grid grid-cols-3 gap-2 items-center">
            <div className="text-xs font-mono font-semibold text-slate-700 text-right pr-2">
              Actual: Positive
            </div>
            <div className={`rounded-xl border p-4 transition-all ${cellStyle('tp')}`}>
              <div className="text-[11px] font-mono font-bold uppercase">TP (True Pos)</div>
              <input
                type="number"
                min={0}
                value={tp}
                onChange={(e) => setTp(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full bg-white/80 border border-current/20 rounded-md px-2 py-1 text-lg font-bold font-mono text-center"
              />
            </div>
            <div className={`rounded-xl border p-4 transition-all ${cellStyle('fn')}`}>
              <div className="text-[11px] font-mono font-bold uppercase">FN (False Neg)</div>
              <input
                type="number"
                min={0}
                value={fn}
                onChange={(e) => setFn(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full bg-white/80 border border-current/20 rounded-md px-2 py-1 text-lg font-bold font-mono text-center"
              />
            </div>

            <div className="text-xs font-mono font-semibold text-slate-700 text-right pr-2">
              Actual: Negative
            </div>
            <div className={`rounded-xl border p-4 transition-all ${cellStyle('fp')}`}>
              <div className="text-[11px] font-mono font-bold uppercase">FP (False Pos)</div>
              <input
                type="number"
                min={0}
                value={fp}
                onChange={(e) => setFp(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full bg-white/80 border border-current/20 rounded-md px-2 py-1 text-lg font-bold font-mono text-center"
              />
            </div>
            <div className={`rounded-xl border p-4 transition-all ${cellStyle('tn')}`}>
              <div className="text-[11px] font-mono font-bold uppercase">TN (True Neg)</div>
              <input
                type="number"
                min={0}
                value={tn}
                onChange={(e) => setTn(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full bg-white/80 border border-current/20 rounded-md px-2 py-1 text-lg font-bold font-mono text-center"
              />
            </div>
          </div>
        </div>

        {/* Right Side Corner Readout */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-col justify-between h-full">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-blue-700 font-semibold">
              Selected Metric
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {current.label}: {(current.value * 100).toFixed(1)}%
            </div>
            <div className="mt-2 p-2.5 rounded-lg bg-white border border-blue-100 font-mono text-xs text-slate-700">
              {current.formula}
            </div>
            <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
              {current.detail}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-blue-200/70 grid grid-cols-2 gap-2 text-xs font-mono text-slate-600">
            <div>Acc: {(accuracy * 100).toFixed(1)}%</div>
            <div>Prec: {(precision * 100).toFixed(1)}%</div>
            <div>Rec: {(recall * 100).toFixed(1)}%</div>
            <div>F1: {(f1 * 100).toFixed(1)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}
