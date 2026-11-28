import { History, Trash2, ChevronDown } from 'lucide-react';
import type { CoachSession } from '../lib/storage';

interface Props {
  sessions: CoachSession[];
  onClear: () => void;
}

export default function SessionHistory({ sessions, onClear }: Props) {
  if (sessions.length === 0) return null;

  const avg = Math.round(sessions.reduce((s, x) => s + x.score, 0) / sessions.length);

  return (
    <details className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer items-center justify-between px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <History className="h-4 w-4 text-slate-500" />
          Saved sessions ({sessions.length}) · avg {avg}
        </span>
        <span className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClear();
            }}
            aria-label="Clear saved sessions"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </span>
      </summary>
      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {sessions.map((s) => (
          <li key={s.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                {s.prompt}
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                  s.score >= 80
                    ? 'bg-emerald-50 text-emerald-700'
                    : s.score >= 60
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {s.score}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {s.scenarioLabel} · {s.lang} · {s.pace} wpm · {s.fillerCount} fillers ·{' '}
              {new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
