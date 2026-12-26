import React, { useState, useMemo } from 'react';

export interface ChapterSearchItem {
  id: string;
  title: string;
  description: string;
  url: string;
  order: number;
  notebookTitle: string;
  searchText: string;
}

export interface NoteItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  type: string;
  author: string;
  chaptersCount?: number;
  url: string;
  level?: string;
  chapters?: ChapterSearchItem[];
}

interface Props {
  initialNotes: NoteItem[];
}

export default function CatalogSearch({ initialNotes }: Props) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredNotes = useMemo(() => {
    if (!q) return initialNotes;

    return initialNotes.filter((note) => {
      const noteMatch =
        note.title.toLowerCase().includes(q) ||
        note.description.toLowerCase().includes(q) ||
        note.author.toLowerCase().includes(q) ||
        note.type.toLowerCase().includes(q) ||
        (note.level && note.level.toLowerCase().includes(q));
      const chapterMatch = note.chapters?.some((ch) => ch.searchText.includes(q));
      return noteMatch || chapterMatch;
    });
  }, [initialNotes, q]);

  const matchingChapters = useMemo(() => {
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { ch: ChapterSearchItem; score: number }[] = [];

    for (const note of initialNotes) {
      for (const ch of note.chapters || []) {
        const titleLower = ch.title.toLowerCase();
        const descLower = ch.description.toLowerCase();
        const bodyLower = ch.searchText;

        let score = 0;
        let matchedTokens = 0;

        if (titleLower.includes(q)) score += 100;
        if (descLower.includes(q)) score += 40;

        for (const tok of tokens) {
          let tokMatched = false;
          if (titleLower.includes(tok)) {
            score += 30;
            tokMatched = true;
          }
          if (descLower.includes(tok)) {
            score += 15;
            tokMatched = true;
          }
          // Count occurrences in full text
          let count = 0;
          let pos = bodyLower.indexOf(tok);
          while (pos !== -1 && count < 20) {
            count++;
            pos = bodyLower.indexOf(tok, pos + tok.length);
          }
          if (count > 0) {
            score += 4 * Math.log(1 + count);
            tokMatched = true;
          }
          if (tokMatched) matchedTokens++;
        }

        if (matchedTokens === tokens.length && tokens.length > 1) {
          score += 25;
        }

        if (score > 0) {
          scored.push({ ch, score });
        }
      }
    }

    scored.sort((a, b) => b.score - a.score || a.ch.order - b.ch.order);
    return scored.map((s) => s.ch);
  }, [initialNotes, q]);

  return (
    <div className="w-full">
      {/* Search Filter Input - Clean Technical Notebook Style */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter notes or chapters..."
          className="w-full pl-11 pr-20 py-3.5 text-sm bg-white border border-slate-300 rounded-xl shadow-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 font-mono transition-all"
        />
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center gap-2">
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="text-xs font-mono text-blue-600 hover:text-blue-800 transition-colors px-2 py-1"
            >
              Clear
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-300 rounded">
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 text-xs font-mono tracking-wider text-slate-500 uppercase font-semibold">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-600"></span>
          NOTEBOOKS
        </span>
        <span className="text-slate-400 font-normal">
          {filteredNotes.length} notebook{filteredNotes.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Rich Notebook Cards List */}
      <div className="space-y-4">
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            className="group relative bg-white border border-slate-300 rounded-xl p-6 sm:p-7 shadow-xs hover:border-blue-500 hover:shadow-md transition-all"
          >
            {/* Top Row: Meta badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded">
                  {note.type}
                </span>
                {note.level && (
                  <span className="font-mono text-[11px] text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded">
                    {note.level}
                  </span>
                )}
                <span className="font-mono text-[11px] text-slate-500">
                  Author: <strong className="text-slate-700">{note.author}</strong>
                </span>
              </div>

              <span className="font-mono text-xs text-blue-700 font-semibold bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200/60">
                {note.chaptersCount || 1} Chapter
              </span>
            </div>

            {/* Notebook Title */}
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              <a href={note.url} className="focus:outline-none">
                {note.title}
              </a>
            </h2>

            {/* Description */}
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed font-sans">
              {note.description}
            </p>

            {/* Featured Chapter Highlight Box */}
            <div className="mt-5 p-4 rounded-lg bg-blue-50/50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  01
                </div>
                <div>
                  <h3 className="font-mono text-sm font-bold text-slate-900">
                    Linear Regression
                  </h3>
                  <p className="text-xs text-slate-600 font-sans mt-0.5">
                    Understanding linear regression mathematically, geometrically, and algorithmically with interactive simulations.
                  </p>
                </div>
              </div>

              <a
                href={`${note.url}/01-linear-regression`}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-semibold transition-colors"
              >
                <span>Read Chapter</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            {/* Card Footer Actions */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
              <a
                href={note.url}
                className="text-slate-600 hover:text-blue-600 font-medium transition-colors"
              >
                Curriculum Syllabus →
              </a>
              <span className="text-slate-400">
                15 min read
              </span>
            </div>
          </div>
        ))}

        {filteredNotes.length === 0 && matchingChapters.length === 0 && (
          <div className="text-center py-14 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="font-mono text-sm text-slate-400">No notes found matching "{query}"</p>
            <button
              onClick={() => setQuery('')}
              className="mt-3 text-xs font-mono text-blue-600 hover:underline"
            >
              Clear filter
            </button>
          </div>
        )}
      </div>

      {/* Matching Chapters Section (shown when searching) */}
      {q && matchingChapters.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4 text-xs font-mono tracking-wider text-slate-500 uppercase font-semibold">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              MATCHING CHAPTERS
            </span>
            <span className="text-slate-400 font-normal">
              {matchingChapters.length} {matchingChapters.length === 1 ? 'CHAPTER' : 'CHAPTERS'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {matchingChapters.map((ch) => (
              <a
                key={ch.id}
                href={ch.url}
                className="group flex items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 mb-1">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                      Ch {String(ch.order).padStart(2, '0')}
                    </span>
                    <span className="truncate">{ch.notebookTitle}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {ch.title}
                  </h4>
                  {ch.description && (
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {ch.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 font-mono text-xs text-blue-600 group-hover:translate-x-0.5 transition-transform">
                  Read →
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
