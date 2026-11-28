export interface CoachSession {
  id: string;
  date: string; // ISO
  scenarioLabel: string;
  lang: string;
  prompt: string;
  transcript: string;
  score: number;
  pace: number;
  wordCount: number;
  fillerCount: number;
}

const KEY = 'confidvoice.sessions.v1';

export function loadSessions(): CoachSession[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session: CoachSession): CoachSession[] {
  const sessions = [session, ...loadSessions()].slice(0, 50);
  try {
    localStorage.setItem(KEY, JSON.stringify(sessions));
  } catch {
    // storage full/blocked — silently keep in-memory list for this visit
  }
  return sessions;
}

export function clearSessions(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // noop
  }
}
