import React, { useState } from 'react';

export default function PipelineLeakagePlot() {
  const [safe, setSafe] = useState<boolean>(true);

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Workflow Diagram
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            Clean Pipeline vs Data Leakage
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSafe(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              safe ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Safe Pipeline
          </button>
          <button
            onClick={() => setSafe(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              !safe ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Data Leakage
          </button>
        </div>
      </div>

      <div className="mt-5 p-4 rounded-xl border bg-slate-50/70">
        {safe ? (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
            <span className="px-3 py-2 rounded-lg bg-white border border-slate-300 font-semibold">Raw Data</span>
            <span>→</span>
            <span className="px-3 py-2 rounded-lg bg-blue-600 text-white font-semibold">1. Train/Test Split</span>
            <span>→</span>
            <span className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-semibold">2. Fit Scaler on Train Only</span>
            <span>→</span>
            <span className="px-3 py-2 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 font-semibold">3. Transform Test</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
            <span className="px-3 py-2 rounded-lg bg-white border border-slate-300 font-semibold">Raw Data</span>
            <span>→</span>
            <span className="px-3 py-2 rounded-lg bg-rose-600 text-white font-semibold">1. Fit Scaler on ALL Data (LEAK!)</span>
            <span>→</span>
            <span className="px-3 py-2 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 font-semibold">2. Train/Test Split</span>
            <span>→</span>
            <span className="px-3 py-2 rounded-lg bg-rose-100 text-rose-900 border border-rose-300 font-semibold">Fake High Test Score</span>
          </div>
        )}
      </div>
    </div>
  );
}
