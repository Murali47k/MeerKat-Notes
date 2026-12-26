import React, { useState } from 'react';

export default function CrossValidationPlot() {
  const k = 5;
  const [activeFold, setActiveFold] = useState<number>(0);

  return (
    <div className="my-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-50">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
            Interactive Diagram
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-1.5">
            5-Fold Cross-Validation Visualizer
          </h3>
          <p className="text-xs text-slate-500">
            Click a fold button to see how every sample gets used once for validation and {k - 1} times for training.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 my-4">
        {Array.from({ length: k }, (_, i) => (
          <button
            key={i}
            onClick={() => setActiveFold(i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              activeFold === i ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
            }`}
          >
            Fold {i + 1}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {Array.from({ length: k }, (_, row) => (
          <div
            key={row}
            className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
              row === activeFold ? 'bg-blue-50/70 border-blue-300' : 'bg-slate-50/40 border-slate-100 opacity-75'
            }`}
          >
            <span className="text-[11px] font-mono font-semibold text-slate-600 w-16 shrink-0">
              Iter {row + 1}
            </span>
            <div className="grid grid-cols-5 gap-1.5 flex-1">
              {Array.from({ length: k }, (_, col) => {
                const isVal = col === row;
                return (
                  <div
                    key={col}
                    className={`py-2 rounded-md text-center text-[11px] font-mono font-semibold ${
                      isVal
                        ? 'bg-amber-400 text-amber-950'
                        : 'bg-blue-500 text-white'
                    }`}
                  >
                    {isVal ? 'Val' : 'Train'}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
