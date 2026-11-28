# Project memory

## Product intent & audience

- **ConfidVoice**: voice-first confidence & answer coach. Students (college viva, project defense, exam answers) and professionals (job interviews, boss/client updates).
- Strictly voice + answer structure coaching. No camera or body-language tracking.
- Practice/coaching tool only — not a formal assessment or HR hiring decision system.

## Brand personality & voice

- Calm, supportive, clear. Encouraging feedback ("what was clear", "what to improve", "stronger sample way to say it").
- Respectful of regional accents and code-switching; friendly error nudges over harsh warnings.

## Visual design & UX direction

- Mobile-first, calm teal + neutral palette, high-contrast for readability.
- Header language picker; role tabs (Student/Professional) + scenario selector; sample prompts with shuffle + custom topic input (type or speak).
- UI states: Idle, Recording (live transcript + timer + recording dot), Analyzing, Feedback Ready, Error.
- Always-visible text box fallback alongside live speech transcript so users can edit misheard words.
- Status pill: "Local Coach Mode: API key not set (running offline browser & rule coach)".
- Footer disclaimer on every screen.
- lucide-react icons only; `@/` path alias for imports; Tailwind classes (avoid invalid size classes).

## Decisions, constraints & rationale

- Client-side only; no external API keys required. No `.env` needed to run.
- Uses browser Web Speech API: `SpeechRecognition`/`webkitSpeechRecognition` for input, `speechSynthesis` for coach feedback playback in chosen language.
- Confidence & Delivery score (0–100) from: speaking pace (WPM), filler-word count (English + Indic: "um", "uh", "like", "actually", "basically", "matlab", "haan", "jem ke"), and answer length/completeness.
- Structure Coach feedback suggests patterns (e.g., situation→action→result; direct answer→reason→example) and gives a stronger sample phrasing plus 1–2 follow-up practice questions.
- Saved sessions via localStorage (average score + history).
- Languages supported: en-IN, hi-IN, gu-IN, mr-IN, ta-IN, te-IN, kn-IN, bn-IN, pa-IN.
- Docker: build & serve on port 3000.
- Custom logic ~300+ lines across hooks, confidence analyzer, UI components.
- `.bolt/prompt` is authoritative for global design/build instructions (not duplicated here).

## Open questions & assumptions

- Speech recognition only works reliably over HTTPS or localhost; Chrome/Edge best supported — text fallback covers unsupported cases. Assumed acceptable.
- Cross-browser filler-word/structure detection for code-switched Indic+English speech is heuristic; accuracy may vary.
- No backend persistence assumed; all session data stays on-device.