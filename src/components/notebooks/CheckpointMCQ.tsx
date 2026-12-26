import React, { useState } from 'react';

export interface MCQQuestion {
  id: number;
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface CheckpointMCQProps {
  questions: MCQQuestion[];
}

function MCQCard({
  item,
  index,
  selected,
  onSelect,
}: {
  item: MCQQuestion;
  index: number;
  selected: number | null;
  onSelect: (optIdx: number) => void;
}) {
  const answered = selected !== null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <p className="text-sm font-semibold text-slate-900 leading-snug mb-4">
        <span className="font-mono text-blue-600 mr-2">Q{index + 1}.</span>
        {item.q}
      </p>

      <div className="space-y-2">
        {item.options.map((opt, i) => {
          let style =
            'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-blue-50 cursor-pointer';
          if (answered) {
            if (i === item.correct)
              style = 'border-green-500 bg-green-50 text-green-900 font-semibold';
            else if (i === selected)
              style = 'border-red-400 bg-red-50 text-red-800';
            else style = 'border-slate-100 bg-slate-50 text-slate-400 opacity-60';
          }

          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => onSelect(i)}
              className={`w-full text-left text-sm px-4 py-2.5 rounded-lg border transition-all flex items-center gap-3 ${style}`}
            >
              <span className="font-mono text-xs shrink-0 w-5 h-5 rounded-full border border-current flex items-center justify-center">
                {answered && i === item.correct
                  ? '✓'
                  : answered && i === selected
                    ? '✗'
                    : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`mt-4 p-3.5 rounded-lg text-xs leading-relaxed ${
            selected === item.correct
              ? 'bg-green-50 border border-green-200 text-green-900'
              : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <span className="font-bold mr-1">
            {selected === item.correct ? 'Correct!' : 'Incorrect.'}
          </span>
          {item.explanation}
        </div>
      )}
    </div>
  );
}

export default function CheckpointMCQ({ questions }: CheckpointMCQProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] === q.correct
  ).length;
  const allAnswered = answeredCount === questions.length && questions.length > 0;

  return (
    <div className="my-8 font-sans">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-600"></span>
          <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-600">
            Quick Check: {questions.length} Multiple Choice Questions
          </h4>
        </div>
        {answeredCount > 0 && (
          <button
            onClick={() => setAnswers({})}
            className="text-xs font-mono text-slate-500 hover:text-slate-800 underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((item, i) => (
          <MCQCard
            key={item.id}
            item={item}
            index={i}
            selected={answers[item.id] ?? null}
            onSelect={(optIdx) =>
              setAnswers((prev) => ({ ...prev, [item.id]: optIdx }))
            }
          />
        ))}
      </div>

      {allAnswered && (
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-900">
              Score: {correctCount} / {questions.length}
            </p>
            <p className="text-xs text-blue-700 mt-0.5">
              {correctCount === questions.length
                ? 'Perfect! You have mastered the concepts in this chapter.'
                : correctCount >= 3
                  ? 'Good job! Review the explanations above for any missed questions.'
                  : 'Consider skimming the chapter sections above and trying again.'}
            </p>
          </div>
          <button
            onClick={() => setAnswers({})}
            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-mono font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
