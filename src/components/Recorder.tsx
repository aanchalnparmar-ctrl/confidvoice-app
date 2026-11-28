import { Mic, Square, Keyboard, RotateCcw, MicOff } from 'lucide-react';
import type { UseSpeechRecognition } from '../hooks/useSpeechRecognition';

interface Props {
  rec: UseSpeechRecognition;
  onDone: () => void;
  onCancel: () => void;
  hasTranscript: boolean;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

const ERROR_COPY: Record<string, string> = {
  'microphone-blocked':
    'Microphone access is blocked. You can type your answer below instead — the coach works the same way.',
  'no-speech':
    'We couldn\u2019t hear anything. Speak a little closer to the mic, or type your answer below.',
  network:
    'Speech recognition needs a network connection. Check it once, or type your answer instead.',
  generic: 'Something went wrong while listening. Try again, or type your answer below.',
};

export default function Recorder({
  rec,
  onDone,
  onCancel,
  hasTranscript,
}: Props) {
  const { status, transcript, interim, elapsed, error } = rec;
  const recording = status === 'recording';

  return (
    <section className="space-y-3">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
          <MicOff className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{ERROR_COPY[error] ?? ERROR_COPY.generic}</p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`relative flex h-3 w-3 ${
                recording ? '' : 'opacity-40'
              }`}
            >
              {recording && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-60" />
              )}
              <span
                className={`relative inline-flex h-3 w-3 rounded-full ${
                  recording ? 'bg-rose-500' : 'bg-slate-400'
                }`}
              />
            </span>
            <span className="text-sm font-medium text-slate-700">
              {recording ? 'Recording…' : 'Ready'}
            </span>
          </div>
          <span
            className={`font-mono text-sm tabular-nums ${
              recording ? 'text-rose-600' : 'text-slate-500'
            }`}
          >
            {formatTime(elapsed)}
          </span>
        </div>

        {/* live transcript */}
        <div className="mt-3 min-h-[7rem] rounded-xl bg-slate-50 p-3 text-sm leading-relaxed">
          {transcript || interim ? (
            <p className="text-slate-800">
              {transcript}
              {interim && <span className="text-slate-400"> {interim}</span>}
            </p>
          ) : (
            <p className="text-slate-400">
              {recording
                ? 'Listening… speak your answer naturally.'
                : 'Tap the mic and speak your answer.'}
            </p>
          )}
        </div>

        {/* editable transcript fallback */}
        <textarea
          value={transcript}
          onChange={(e) => rec.setTranscript(e.target.value)}
          placeholder="Mic blocked or want to edit? Type or fix your answer here — the coach scores it the same way."
          rows={3}
          className="mt-3 w-full resize-y rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {recording ? (
            <button
              type="button"
              onClick={rec.stop}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Square className="h-4 w-4" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={rec.start}
              disabled={!rec.supported}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
            >
              <Mic className="h-4 w-4" />
              {hasTranscript ? 'Record again' : 'Start speaking'}
            </button>
          )}
          {hasTranscript && !recording && (
            <button
              type="button"
              onClick={onDone}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-teal-600 px-4 py-3 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50"
            >
              <Keyboard className="h-4 w-4" />
              Get feedback
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>

        {!rec.supported && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <Keyboard className="h-3.5 w-3.5" />
            Voice input isn’t supported in this browser — use the text box above; everything else works fully.
          </p>
        )}
      </div>
    </section>
  );
}
