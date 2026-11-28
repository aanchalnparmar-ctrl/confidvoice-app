import { useState } from 'react';
import { Shuffle, Mic, Keyboard, ArrowRight } from 'lucide-react';

interface Props {
  prompts: string[];
  prompt: string;
  onPromptChange: (p: string) => void;
  onPickRandom: () => void;
  onStart: () => void;
  disabled?: boolean;
}

export default function PromptCard({
  prompts,
  prompt,
  onPromptChange,
  onPickRandom,
  onStart,
  disabled,
}: Props) {
  const [editing, setEditing] = useState(false);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Practice question
        </span>
        <button
          type="button"
          onClick={onPickRandom}
          className="flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-teal-400 hover:text-teal-700"
        >
          <Shuffle className="h-3 w-3" />
          Shuffle
        </button>
      </div>

      {editing ? (
        <div className="mt-3">
          <input
            autoFocus
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder="Type or speak your own question or topic…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Or pick a suggested one below — you can also speak a custom topic later.
          </p>
        </div>
      ) : (
        <p className="mt-2 text-base font-medium leading-relaxed text-slate-900">
          {prompt}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {prompts.slice(0, 3).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              onPromptChange(p);
              setEditing(false);
            }}
            className={`max-w-full truncate rounded-full border px-2.5 py-1 text-xs transition-colors ${
              p === prompt && !editing
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-2.5 py-1 text-xs text-slate-500 hover:border-teal-400 hover:text-teal-700"
        >
          {editing ? <Keyboard className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
          {editing ? 'Done' : 'Custom topic'}
        </button>
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={disabled}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 disabled:opacity-50"
      >
        Start practice
        <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}
