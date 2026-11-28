import { FILLER_WORDS, type LangCode } from './i18n';

export type AnswerChannel = 'voice' | 'text';

export interface AnalysisInput {
  transcript: string;
  /** seconds of speech captured while recording */
  durationSec: number;
  lang: LangCode;
  channel: AnswerChannel;
}

export interface StructureFeedback {
  heading: string;
  detail: string;
  tone: 'good' | 'improve';
}

export interface SampleLine {
  label: string;
  text: string;
}

export interface Analysis {
  score: number;
  pace: number; // words per minute
  wordCount: number;
  fillerCount: number;
  fillersFound: string[];
  completeness: number; // 0..1
  clarity: number; // 0..1
  paceVerdict: 'too-slow' | 'good' | 'too-fast';
  strengths: string[];
  structure: StructureFeedback[];
  sampleLines: SampleLine[];
  followUps: string[];
  quality: 'ok' | 'too-short' | 'noisy';
}

const MIN_WORDS = 12;

function normalize(text: string): string {
  return text.toLowerCase().replace(/[.,!?;:"'()\-—]/g, ' ').replace(/\s+/g, ' ').trim();
}

function countWords(text: string): number {
  const t = normalize(text);
  if (!t) return 0;
  return t.split(' ').filter(Boolean).length;
}

function findFillers(text: string): { count: number; found: string[] } {
  const t = normalize(text);
  const found: string[] = [];
  let count = 0;
  for (const filler of FILLER_WORDS) {
    // count phrase occurrences ("you know", "jem ke" etc.)
    const re = new RegExp(`(^|\\s)${escapeRegex(filler)}(\\s|$)`, 'g');
    const matches = t.match(re);
    if (matches) {
      count += matches.length;
      found.push(filler);
    }
  }
  return { count, found };
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countSentences(text: string): number {
  const parts = text.split(/[.!?।॥]\s*|\n+/).filter((s) => s.trim().length > 0);
  return parts.length || (text.trim() ? 1 : 0);
}

function hasResultWords(t: string): boolean {
  const markers = [
    'result', 'learned', 'achieved', 'finally', 'outcome', 'impact', 'improved',
    'नतीजा', 'सीखा', 'अंत में', 'परिणाम',
    'પરિણામ', 'શીખ્યા',
    'शिकलो', 'निकाल',
    'முடிவு', 'கற்றுக்',
    'ఫలితం', 'నేర్చుకు',
    'ಫಲಿತಾಂಶ', 'ಕಲಿತ',
    'ফল', 'শিখলাম',
    'ਨਤੀਜਾ', 'ਸਿੱਖਿਆ',
  ];
  return markers.some((m) => t.includes(m));
}

function hasReasonWords(t: string): boolean {
  const markers = [
    'because', 'since', 'so that', 'therefore', 'reason',
    'क्योंकि', 'इसलिए',
    'કારણ કે', 'એટલે',
    'कारण', 'म्हणून',
    'ஏனெனில்', 'எனவே',
    'ఎందుకంటే', 'కాబట్టి',
    'ಏಕೆಂದರೆ', 'ಆದ್ದರಿಂದ',
    'কারণ', 'তাই',
    'ਕਿਉਂਕਿ', 'ਇਸ ਲਈ',
  ];
  return markers.some((m) => t.includes(m));
}

function hasExampleWords(t: string): boolean {
  const markers = [
    'example', 'for instance', 'for example',
    'उदाहरण', 'जैसे',
    'ઉદાહરણ', 'જેમ કે',
    'उदाहरण', 'उदा',
    'உதாரணம்',
    'ఉదాహరణ',
    'ಉದಾಹರಣೆ',
    'উদাহরণ',
    'ਉਦਾਹਰਨ',
  ];
  return markers.some((m) => t.includes(m));
}

export function analyzeAnswer(input: AnalysisInput): Analysis {
  const { transcript, durationSec, channel } = input;
  const words = countWords(transcript);
  const { count: fillerCount, found: fillersFound } = findFillers(transcript);
  const sentences = countSentences(transcript);
  const norm = normalize(transcript);

  const isTooShort = words < MIN_WORDS;
  // Voice input with a long transcript but near-zero measured duration, or a
  // very high word rate, usually means noise/misrecognition.
  const wordsPerMin = durationSec > 3 ? Math.round((words / durationSec) * 60) : 0;
  const isNoisy =
    channel === 'voice' &&
    ((words >= MIN_WORDS && durationSec > 3 && wordsPerMin > 320) ||
      (transcript.trim().length > 0 && words === 0));

  let paceVerdict: Analysis['paceVerdict'] = 'good';
  if (wordsPerMin > 0) {
    if (wordsPerMin < 95) paceVerdict = 'too-slow';
    else if (wordsPerMin > 185) paceVerdict = 'too-fast';
  }

  // Completeness: length + a closing/result signal + examples.
  const lengthScore = Math.min(1, words / 90);
  const hasResult = hasResultWords(norm);
  const hasExample = hasExampleWords(norm);
  const completeness = clamp(0.5 * lengthScore + 0.3 * (hasResult ? 1 : 0.35) + 0.2 * (hasExample ? 1 : 0.4));

  // Clarity: filler density + sentence variety.
  const fillerRate = words > 0 ? fillerCount / words : 0;
  const fillerPenalty = clamp(fillerRate * 6); // ~1 filler per 12 words ≈ heavy
  const sentenceVariety = sentences >= 3 ? 1 : sentences === 2 ? 0.75 : 0.5;
  const clarity = clamp(sentenceVariety * (1 - 0.65 * fillerPenalty));

  const paceScore =
    paceVerdict === 'good' ? 1 : paceVerdict === 'too-fast' ? 0.6 : 0.65;

  const score = isTooShort || isNoisy
    ? 0
    : Math.round(
        100 * (0.4 * completeness + 0.35 * clarity + 0.25 * paceScore)
      );

  const strengths: string[] = [];
  if (!isTooShort && words >= 40) strengths.push('length');
  if (fillerRate < 0.02) strengths.push('low-filler');
  if (hasExample) strengths.push('example');
  if (hasResult) strengths.push('result');
  if (paceVerdict === 'good') strengths.push('pace');

  const structure: StructureFeedback[] = [];
  if (isTooShort) {
    structure.push({
      heading: 'too-short',
      detail: 'Answer was very short. Aim for 60–120 words: main point, one reason, one example.',
      tone: 'improve',
    });
  } else {
    structure.push({
      heading: 'clear',
      detail: hasExample
        ? 'You backed your point with an example, which makes answers convincing.'
        : 'Your main message came through clearly.',
      tone: 'good',
    });
    if (!hasReasonWords(norm)) {
      structure.push({
        heading: 'reason',
        detail: 'Add a clear “because…” so the listener understands why your point holds.',
        tone: 'improve',
      });
    }
    if (!hasResult) {
      structure.push({
        heading: 'result',
        detail: 'Close with an outcome or what you learned (situation → action → result).',
        tone: 'improve',
      });
    }
    if (fillerRate >= 0.04) {
      structure.push({
        heading: 'fillers',
        detail: `You used ${fillerCount} filler words. Pause silently instead — a short pause sounds more confident than “um”.`,
        tone: 'improve',
      });
    }
  }

  return {
    score,
    pace: wordsPerMin,
    wordCount: words,
    fillerCount,
    fillersFound,
    completeness,
    clarity,
    paceVerdict,
    strengths,
    structure,
    sampleLines: buildSampleLines(structure),
    followUps: buildFollowUps(input.lang),
    quality: isNoisy ? 'noisy' : isTooShort ? 'too-short' : 'ok',
  };
}

function buildSampleLines(structure: StructureFeedback[]): SampleLine[] {
  const lines: SampleLine[] = [];
  if (structure.some((s) => s.heading === 'reason')) {
    lines.push({
      label: 'Add a reason',
      text: '“The main point is X. This matters because Y, so it directly affects the outcome.”',
    });
  }
  if (structure.some((s) => s.heading === 'result')) {
    lines.push({
      label: 'Close with a result',
      text: '“As a result, we finished ahead of time, and I learned to plan buffer into every deadline.”',
    });
  }
  if (structure.some((s) => s.heading === 'fillers')) {
    lines.push({
      label: 'Replace fillers with pauses',
      text: 'Instead of “um, basically like…”, say: “There are two things I want to highlight.” (pause) “First…”',
    });
  }
  if (lines.length === 0) {
    lines.push({
      label: 'Stronger version',
      text: '“Direct answer first, then one reason, then one example, then one-line summary.”',
    });
  }
  return lines.slice(0, 2);
}

function buildFollowUps(lang: LangCode): string[] {
  const bank: Record<LangCode, string[]> = {
    'en-IN': [
      'Can you give a specific number or date to make that stronger?',
      'What was the biggest risk, and how did you handle it?',
      'If the listener only remembered one line, what should it be?',
    ],
    'hi-IN': [
      'क्या आप एक ठोस उदाहरण या आंकड़ा दे सकते हैं?',
      'सबसे बड़ी दिक्कत क्या थी और आपने कैसे संभाला?',
      'यदि सुनने वाला सिर्फ एक बात याद रखे, तो वो क्या हो?',
    ],
    'gu-IN': [
      'શું તમે કોઈ ચોક્કસ ઉદાહરણ કે આંકડો આપી શકો?',
      'સૌથી મોડી તકલીફ શું હતી અને કેવી રીતે સંભાળી?',
      'સાંભળનાર ફક્ત એક વાત યાદ રાખે, તો એ શું હોવી જોઈએ?',
    ],
    'mr-IN': [
      'तुम्ही एक ठोस उदाहरण किंवा आकडा देऊ शकता का?',
      'सर्वात मोडीची अडचण काय होती आणि तुम्ही कशी हाताळली?',
      'ऐकणारा फक्त एक गोष्ट लक्षात ठेवली, तर ती काय असावी?',
    ],
    'ta-IN': [
      'ஒரு குறிப்பிட்ட உதாரணம் அல்லது எண்ணைச் சொல்ல முடியுமா?',
      'மிகப்பெரிய சிக்கல் என்ன, அதை எப்படி கையாண்டீர்கள்?',
      'கேட்பவர் ஒரு வரியை மட்டும் நினைவில் வைத்தால், அது எது?',
    ],
    'te-IN': [
      'ఒక నిర్దిష్ట ఉదాహరణ లేదా సంఖ్య చెప్పగలరా?',
      'అతిపెద్ద సమస్య ఏమిటి, దాన్ని ఎలా ఎదుర్కొన్నారు?',
      'వినేవారు ఒక్క మాట గుర్తుంచుకుంటే, అది ఏమిటి?',
    ],
    'kn-IN': [
      'ಒಂದು ನಿರ್ದಿಷ್ಟ ಉದಾಹರಣೆ ಅಥವಾ ಸಂಖ್ಯೆ ಹೇಳಬಹುದೇ?',
      'ದೊಡ್ಡ ಸಮಸ್ಯೆ ಯಾವುದು, ಅದನ್ನು ಹೇಗೆ ನಿಭಾಯಿಸಿದರು?',
      'ಕೇಳುವವರು ಒಂದು ಮಾತನ್ನು ಮಾತ್ರ ನೆನಪಿಟ್ಟುಕೊಂಡರೆ, ಅದು ಯಾವುದು?',
    ],
    'bn-IN': [
      'একটি নির্দিষ্ট উদাহরণ বা সংখ্যা বলতে পারেন?',
      'সবচেয়ে বড় সমস্যা কী ছিল, কীভাবে সামলেছিলেন?',
      'শ্রোতা যদি একটি কথা মনে রাখে, তবে তা কী হবে?',
    ],
    'pa-IN': [
      'ਕੀ ਤੁਸੀਂ ਇੱਕ ਠੋਸ ਉਦਾਹਰਨ ਜਾਂ ਅੰਕੜਾ ਦੇ ਸਕਦੇ ਹੋ?',
      'ਸਭ ਤੋਂ ਵੱਡੀ ਮੁਸੀਬਤ ਕੀ ਸੀ, ਤੁਸੀਂ ਕਿਵੇਂ ਸੰਭਾਲੀ?',
      'ਸੁਣਨ ਵਾਲਾ ਸਿਰਫ਼ ਇੱਕ ਗੱਲ ਯਾਦ ਰੱਖੇ, ਤਾਂ ਉਹ ਕੀ ਹੋਵੇ?',
    ],
  };
  const all = bank[lang];
  return [all[0], all[1]];
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, v));
}
