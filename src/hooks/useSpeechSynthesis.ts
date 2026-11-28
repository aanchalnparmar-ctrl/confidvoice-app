import { useCallback, useRef, useState } from 'react';

export function useSpeechSynthesis() {
  const [speaking, setSpeaking] = useState(false);
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const pickVoice = useCallback((lang: string): SpeechSynthesisVoice | null => {
    if (!supported) return null;
    const voices = window.speechSynthesis.getVoices();
    const base = lang.split('-')[0];
    return (
      voices.find((v) => v.lang === lang) ||
      voices.find((v) => v.lang.startsWith(base)) ||
      null
    );
  }, [supported]);

  const speak = useCallback((text: string, lang: string) => {
    if (!supported || !text.trim()) return;
    window.speechSynthesis.cancel();
    // Cancel then wait a tick: Chrome sometimes keeps the previous utterance.
    setTimeout(() => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.95;
      u.pitch = 1;
      const voice = voiceRef.current && voiceRef.current.lang.startsWith(lang.split('-')[0])
        ? voiceRef.current
        : pickVoice(lang);
      if (voice) u.voice = voice;
      voiceRef.current = voice;
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      u.onstart = () => setSpeaking(true);
      window.speechSynthesis.speak(u);
      setSpeaking(true);
    }, 60);
  }, [pickVoice, supported]);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { supported, speaking, speak, cancel };
}
