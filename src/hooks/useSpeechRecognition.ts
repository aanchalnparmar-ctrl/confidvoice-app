import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [i: number]: { isFinal: boolean; 0: { transcript: string } };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>;
  return (w['SpeechRecognition'] || w['webkitSpeechRecognition']) as
    | (new () => SpeechRecognitionLike)
    | null
    | undefined ?? null;
}

export type RecogStatus = 'unsupported' | 'idle' | 'recording' | 'error';

export interface UseSpeechRecognition {
  supported: boolean;
  status: RecogStatus;
  transcript: string;
  interim: string;
  error: string | null;
  elapsed: number;
  start: () => void;
  stop: () => void;
  reset: () => void;
  setTranscript: (t: string) => void;
  dismissError: () => void;
}

export function useSpeechRecognition(lang: string): UseSpeechRecognition {
  const supported = getRecognitionCtor() !== null;
  const [status, setStatus] = useState<RecogStatus>(supported ? 'idle' : 'unsupported');
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopTimer();
      recRef.current?.abort();
    };
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setStatus('unsupported');
      return;
    }
    setError(null);
    finalRef.current = '';
    setTranscript('');
    setInterim('');
    setElapsed(0);

    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = langRef.current;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalRef.current += res[0].transcript + ' ';
        else interimText += res[0].transcript;
      }
      setTranscript(finalRef.current.trim());
      setInterim(interimText);
    };

    rec.onerror = (e) => {
      stopTimer();
      setStatus('error');
      const code = e.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setError('microphone-blocked');
      } else if (code === 'no-speech') {
        setError('no-speech');
      } else if (code === 'network') {
        setError('network');
      } else if (code !== 'aborted') {
        setError('generic');
      }
    };

    rec.onend = () => {
      // Auto-restart while user intends to keep recording (browsers stop
      // recognition after pauses in continuous mode).
      if (recRef.current === rec && timerRef.current) {
        try { rec.start(); } catch { /* already started */ }
      }
    };

    try {
      rec.start();
      setStatus('recording');
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } catch {
      setStatus('error');
      setError('generic');
    }
  }, []);

  const stop = useCallback(() => {
    stopTimer();
    const rec = recRef.current;
    recRef.current = null;
    try { rec?.stop(); } catch { /* noop */ }
    setStatus((s) => (s === 'recording' ? 'idle' : s));
    setInterim('');
  }, []);

  const reset = useCallback(() => {
    stopTimer();
    const rec = recRef.current;
    recRef.current = null;
    try { rec?.abort(); } catch { /* noop */ }
    finalRef.current = '';
    setTranscript('');
    setInterim('');
    setElapsed(0);
    setError(null);
    setStatus(supported ? 'idle' : 'unsupported');
  }, [supported]);

  const dismissError = useCallback(() => setError(null), []);

  return {
    supported,
    status,
    transcript,
    interim,
    error,
    elapsed,
    start,
    stop,
    reset,
    setTranscript,
    dismissError,
  };
}
