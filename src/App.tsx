import { useEffect, useMemo, useState } from 'react';
import { Mic, Info, ShieldCheck } from 'lucide-react';
import { LANGUAGES, getPrompts, ROLES, type LangCode } from './lib/i18n';
import { analyzeAnswer, type Analysis } from './lib/analyzer';
import { loadSessions, saveSession, clearSessions, type CoachSession } from './lib/storage';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import ScenarioSelector from './components/ScenarioSelector';
import PromptCard from './components/PromptCard';
import Recorder from './components/Recorder';
import FeedbackPanel from './components/FeedbackPanel';
import SessionHistory from './components/SessionHistory';

type Phase = 'setup' | 'record' | 'analyzing' | 'feedback';

export default function App() {
  const [lang, setLang] = useState<LangCode>('en-IN');
  const [role, setRole] = useState('student');
  const [scenario, setScenario] = useState('viva');
  const [promptIndex, setPromptIndex] = useState(0);
  const [customPrompt, setCustomPrompt] = useState('');
  const [phase, setPhase] = useState<Phase>('setup');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [channel, setChannel] = useState<'voice' | 'text'>('voice');
  const [saved, setSaved] = useState(false);
  const [sessions, setSessions] = useState<CoachSession[]>([]);

  const rec = useSpeechRecognition(lang);
  const tts = useSpeechSynthesis();

  useEffect(() => {
    setSessions(loadSessions());
  }, []);

  const roleDef = ROLES.find((r) => r.id === role) ?? ROLES[0];
  const scenarioDef = roleDef.scenarios.find((s) => s.id === scenario) ?? roleDef.scenarios[0];
  const prompts = useMemo(() => getPrompts(lang, scenarioDef.id), [lang, scenarioDef.id]);
  const prompt = customPrompt || prompts[promptIndex % prompts.length];

  const startRecording = () => {
    setAnalysis(null);
    setSaved(false);
    rec.reset();
    setTimeout(() => rec.start(), 30);
    setPhase('record');
  };

  const finishRecording = () => {
    const text = rec.transcript.trim();
    setChannel(rec.supported && text.length > 0 ? 'voice' : 'text');
    setPhase('analyzing');
    setTimeout(() => {
      const result = analyzeAnswer({
        transcript: text,
        durationSec: rec.elapsed,
        lang,
        channel: rec.supported && rec.elapsed > 0 ? 'voice' : 'text',
      });
      setAnalysis(result);
      setPhase('feedback');
    }, 700);
  };

  const handleListen = () => {
    if (!analysis || !tts.supported) return;
    if (tts.speaking) {
      tts.cancel();
      return;
    }
    const lines: string[] = [
      `Your confidence and delivery score is ${analysis.score} out of 100.`,
      `You spoke at ${analysis.pace || 'a steady'} words per minute with ${analysis.fillerCount} filler words.`,
    ];
    for (const s of analysis.structure) {
      lines.push(`${s.heading === 'clear' ? 'What worked' : s.heading.replace('-', ' ')}: ${s.detail}`);
    }
    if (analysis.sampleLines[0]) {
      lines.push(`Try this: ${analysis.sampleLines[0].text}`);
    }
    tts.speak(lines.join(' '), lang);
  };

  const handleSave = () => {
    if (!analysis) return;
    setSessions(
      saveSession({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        scenarioLabel: scenarioDef.label,
        lang,
        prompt,
        transcript: rec.transcript.trim(),
        score: analysis.score,
        pace: analysis.pace,
        wordCount: analysis.wordCount,
        fillerCount: analysis.fillerCount,
      })
    );
    setSaved(true);
  };

  const handleReset = () => {
    tts.cancel();
    rec.reset();
    setAnalysis(null);
    setSaved(false);
    setPhase('setup');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600">
              <Mic className="h-5 w-5 text-white" />
            </span>
            <div>
              <h1 className="text-base font-bold leading-tight">ConfidVoice</h1>
              <p className="text-[11px] leading-tight text-slate-500">Voice-first answer coach</p>
            </div>
          </div>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as LangCode)}
            aria-label="Practice language"
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-500"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 py-5 pb-16">
        {/* Local coach mode pill */}
        <div className="flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-500">
            <ShieldCheck className="h-3 w-3 text-teal-600" />
            Local Coach Mode: API key not set (running offline browser &amp; rule coach)
          </span>
        </div>

        <ScenarioSelector
          role={role}
          scenario={scenarioDef.id}
          onRoleChange={setRole}
          onScenarioChange={setScenario}
        />

        {phase === 'setup' && (
          <PromptCard
            prompts={prompts}
            prompt={prompt}
            onPromptChange={setCustomPrompt}
            onPickRandom={() => {
              setCustomPrompt('');
              setPromptIndex((i) => (i + 1 + Math.floor(Math.random() * (prompts.length - 1))) % prompts.length);
            }}
            onStart={startRecording}
          />
        )}

        {phase === 'record' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-teal-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Your question</p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-teal-900">{prompt}</p>
            </div>
            <Recorder
              rec={rec}
              hasTranscript={rec.transcript.trim().length > 0}
              onDone={finishRecording}
              onCancel={handleReset}
            />
          </div>
        )}

        {phase === 'analyzing' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-100 border-t-teal-600" />
            <p className="mt-4 text-sm font-medium text-slate-700">Analyzing your answer…</p>
            <p className="mt-1 text-xs text-slate-500">Checking pace, fillers, and structure</p>
          </div>
        )}

        {phase === 'feedback' && analysis && (
          <FeedbackPanel
            analysis={analysis}
            channel={channel}
            transcript={rec.transcript.trim()}
            saved={saved}
            onSave={handleSave}
            onRetry={startRecording}
            onListen={handleListen}
            coachSpeaking={tts.speaking}
          />
        )}

        <SessionHistory
          sessions={sessions}
          onClear={() => {
            clearSessions();
            setSessions([]);
          }}
        />

        {/* Disclaimer */}
        <div className="flex items-start gap-2 rounded-xl bg-slate-100 px-4 py-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <p className="text-xs leading-relaxed text-slate-600">
            ConfidVoice is a practice and communication coaching tool. It is not a formal
            assessment, examination, or HR hiring decision system.
          </p>
        </div>
      </main>
    </div>
  );
}
