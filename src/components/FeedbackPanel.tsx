import { Volume2, RefreshCw, Save, Check, AlertTriangle, ThumbsUp, Lightbulb } from 'lucide-react';
import type { Analysis } from '../lib/analyzer';
import type { CoachSession } from '../lib/storage';

interface Props {
  analysis: Analysis;
  channel: 'voice' | 'text';
  transcript: string;
  saved: boolean;
  onSave: () => void;
  onRetry: () => void;
  onListen: () => void;
  coachSpeaking: boolean;
}

function scoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-600';
  if (score >= 60) return 'text-amber-600';
  return 'text-rose-600';
}

function scoreRing(score: number): string {
  if (score >= 80) return 'stroke-emerald-500';
  if (score >= 60) return 'stroke-amber-500';
  return 'stroke-rose-500';
}

export default function FeedbackPanel({
  analysis,
  channel,
  transcript,
  saved,
  onSave,
  onRetry,
  onListen,
  coachSpeaking,
}: Props) {
  const circumference = 2 * Math.PI * 26;

  if (analysis.quality !== 'ok') {
    const noisy = analysis.quality === 'noisy';
    return (
      <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-600" />
        <h3 className="mt-2 text-base font-semibold text-amber-900">
          {noisy
            ? 'That sounded noisy or jumbled'
            : 'Your answer was a bit too short'}
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-amber-800">
          {noisy
            ? 'Background noise may have interfered. Speak closer to the mic in a quieter spot, or edit the transcript directly before scoring.'
            : 'Try to speak for at least 30–45 seconds: main point, one reason, one example. You can also edit the transcript and rescore.'}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {/* Score card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="relative h-16 w-16 shrink-0">
            <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
              <circle cx="32" cy="32" r="26" fill="none" strokeWidth="7" className="stroke-slate-100" />
              <circle
                cx="32" cy="32" r="26" fill="none" strokeWidth="7"
                strokeLinecap="round"
                className={scoreRing(analysis.score)}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - analysis.score / 100)}
              />
            </svg>
            <span className={`absolute inset-0 flex items-center justify-center text-lg font-bold ${scoreColor(analysis.score)}`}>
              {analysis.score}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-slate-900">Confidence &amp; Delivery</h3>
            <p className="mt-0.5 text-sm text-slate-600">
              {analysis.pace} words/min · {analysis.wordCount} words · {analysis.fillerCount} fillers
              {channel === 'text' && ' · typed'}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {analysis.paceVerdict === 'good'
                ? 'Great pace — easy to follow.'
                : analysis.paceVerdict === 'too-fast'
                ? 'Slightly fast — pause between points.'
                : 'A little slow — push energy into key words.'}
            </p>
          </div>
        </div>

        {analysis.fillersFound.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {analysis.fillersFound.slice(0, 8).map((f) => (
              <span key={f} className="rounded-full bg-rose-50 px-2 py-0.5 text-xs text-rose-700">
                “{f}”
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Structure coach */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">Structure Coach</h3>
        <ul className="mt-3 space-y-3">
          {analysis.structure.map((s, i) => (
            <li key={i} className="flex items-start gap-2.5">
              {s.tone === 'good' ? (
                <ThumbsUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              )}
              <div>
                <p className={`text-sm font-medium ${s.tone === 'good' ? 'text-slate-800' : 'text-slate-900'}`}>
                  {s.heading === 'clear' ? 'What worked' :
                   s.heading === 'reason' ? 'Add your reason' :
                   s.heading === 'result' ? 'Land the result' :
                   s.heading === 'fillers' ? 'Trim the fillers' :
                   'Expand your answer'}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{s.detail}</p>
              </div>
            </li>
          ))}
        </ul>

        {analysis.sampleLines.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              A stronger way to say it
            </p>
            {analysis.sampleLines.map((l) => (
              <div key={l.label} className="rounded-xl bg-teal-50 p-3">
                <p className="text-xs font-semibold text-teal-800">{l.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-teal-900">{l.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Follow-ups */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">Keep practicing</h3>
        <ul className="mt-2 space-y-2">
          {analysis.followUps.map((q) => (
            <li key={q} className="rounded-xl bg-slate-50 px-3 py-2.5 text-sm leading-relaxed text-slate-800">
              {q}
            </li>
          ))}
        </ul>
      </div>

      {/* Transcript */}
      <details className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <summary className="cursor-pointer text-sm font-medium text-slate-700">
          View your answer
        </summary>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{transcript}</p>
      </details>

      {/* Actions */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={onListen}
          className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
        >
          <Volume2 className="h-4 w-4" />
          {coachSpeaking ? 'Speaking…' : 'Listen to coach'}
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saved}
          className="flex items-center justify-center gap-2 rounded-xl border border-teal-600 px-4 py-3 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 disabled:opacity-60"
        >
          {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {saved ? 'Saved' : 'Save session'}
        </button>
      </div>
    </section>
  );
}

export type { CoachSession };
