export type LangCode =
  | 'en-IN'
  | 'hi-IN'
  | 'gu-IN'
  | 'mr-IN'
  | 'ta-IN'
  | 'te-IN'
  | 'kn-IN'
  | 'bn-IN'
  | 'pa-IN';

export interface LanguageOption {
  code: LangCode;
  label: string;
  native: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en-IN', label: 'English (India)', native: 'English' },
  { code: 'hi-IN', label: 'Hindi', native: 'हिन्दी' },
  { code: 'gu-IN', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'mr-IN', label: 'Marathi', native: 'मराठी' },
  { code: 'ta-IN', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te-IN', label: 'Telugu', native: 'తెలుగు' },
  { code: 'kn-IN', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'bn-IN', label: 'Bengali', native: 'বাংলা' },
  { code: 'pa-IN', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
];

type Role = 'student' | 'professional';

type ScenarioId =
  | 'viva'
  | 'defense'
  | 'exam'
  | 'interview'
  | 'boss-update'
  | 'client-update';

interface ScenarioDef {
  id: ScenarioId;
  role: Role;
  /** English label so the chrome stays understandable for everyone */
  label: string;
  /** UI strings per language */
  prompts: Record<LangCode, string[]>;
}

const PROMPTS: Record<LangCode, string[]> = {
  'en-IN': [
    'Tell me about a project you are proud of.',
    'Explain the main idea of your last assignment in one minute.',
    'What is your biggest strength, and how has it helped you?',
  ],
  'hi-IN': [
    'अपने आप को दो मिनट में परिचय कराइए।',
    'अपनी सबसे बड़ी ताकत बताइए और उसका एक उदाहरण दीजिए।',
    'अपने किसी प्रोजेक्ट के बारे में बताइए और उससे क्या सीखा।',
  ],
  'gu-IN': [
    'પોતાનો પરિચય બે મિનિટમાં આપો.',
    'તમારી સૌથી મોટી શક્તિ જણાવો અને એક ઉદાહરણ આપો.',
    'તમારા કોઈ પ્રોજેક્ટ વિશે જણાવો અને શું શીખ્યા એ કહો.',
  ],
  'mr-IN': [
    'स्वतःबद्दल दोन मिनिटांत सांगा.',
    'तुमची सर्वात मोठी ताकद सांगा आणि एक उदाहरण द्या.',
    'तुमच्या प्रोजेक्टबद्दल सांगा आणि काय शिकलात ते कळवा.',
  ],
  'ta-IN': [
    'உங்களைப் பற்றி இரண்டு நிமிடங்களில் சொல்லுங்கள்.',
    'உங்கள் மிகப்பெரிய பலம் என்ன, ஒரு உதாரணம் கூறுங்கள்.',
    'உங்கள் திட்டப்பணியைப் பற்றி விளக்குங்கள்.',
  ],
  'te-IN': [
    'మీ గురించి రెండు నిమిషాల్లో చెప్పండి.',
    'మీ అతిపెద్ద బలం ఏమిటో ఒక ఉదాహరణతో చెప్పండి.',
    'మీ ప్రాజెక్ట్ గురించి వివరించండి.',
  ],
  'kn-IN': [
    'ನಿಮ್ಮ ಬಗ್ಗೆ ಎರಡು ನಿಮಿಷ ಹೇಳಿ.',
    'ನಿಮ್ಮ ದೊಡ್ಡ ಸಾಮರ್ಥ್ಯ ಯಾವುದು, ಒಂದು ಉದಾಹರಣೆ ಕೊಡಿ.',
    'ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ಬಗ್ಗೆ ವಿವರಿಸಿ.',
  ],
  'bn-IN': [
    'নিজের সম্পর্কে দুই মিনিটে বলুন।',
    'আপনার সবচেয়ে বড় শক্তি কী, একটি উদাহরণ দিন।',
    'আপনার প্রজেক্ট সম্পর্কে বলুন।',
  ],
  'pa-IN': [
    'ਆਪਣੇ ਬਾਰੇ ਦੋ ਮਿੰਟ ਵਿੱਚ ਦੱਸੋ।',
    'ਆਪਣੀ ਸਭ ਤੋਂ ਵੱਡੀ ਤਾਕਤ ਦੱਸੋ ਅਤੇ ਇੱਕ ਉਦਾਹਰਨ ਦਿਓ।',
    'ਆਪਣੇ ਪ੍ਰੋਜੈਕਟ ਬਾਰੇ ਦੱਸੋ।',
  ],
};

export interface RoleOption {
  id: Role;
  label: string;
  icon: string;
  scenarios: { id: ScenarioId; label: string; icon: string }[];
}

export const ROLES: RoleOption[] = [
  {
    id: 'student',
    label: 'Student',
    icon: 'graduation-cap',
    scenarios: [
      { id: 'viva', label: 'College Viva', icon: 'book-open' },
      { id: 'defense', label: 'Project Defense', icon: 'presentation' },
      { id: 'exam', label: 'Exam Answer', icon: 'pencil' },
    ],
  },
  {
    id: 'professional',
    label: 'Professional',
    icon: 'briefcase',
    scenarios: [
      { id: 'interview', label: 'Job Interview', icon: 'user-check' },
      { id: 'boss-update', label: 'Boss Update', icon: 'send' },
      { id: 'client-update', label: 'Client Update', icon: 'handshake' },
    ],
  },
];

/** Prompts tailored per scenario (falls back to general bank if missing). */
const SCENARIO_PROMPTS: Partial<Record<ScenarioId, Partial<Record<LangCode, string[]>>>> = {
  viva: {
    'en-IN': [
      'Explain the core concept behind your subject today.',
      'Why did you choose this method over alternatives?',
      'What would happen if a key assumption in your project failed?',
    ],
  },
  defense: {
    'en-IN': [
      'Walk me through your project: problem, approach, and result.',
      'What was the hardest part of building this, and how did you solve it?',
      'How would you extend this project further?',
    ],
  },
  exam: {
    'en-IN': [
      'Define the key term and give one real-world example.',
      'Compare two ideas you studied and state when to use each.',
      'Summarize the chapter in a direct answer, reason, and example.',
    ],
  },
  interview: {
    'en-IN': [
      'Tell me about a time you handled pressure or a tight deadline.',
      'Describe a conflict with a teammate and how you resolved it.',
      'Why should we hire you for this role?',
    ],
  },
  'boss-update': {
    'en-IN': [
      'Give a 60-second status update: what is done, what is next, what is blocked.',
      'You missed a deadline. How do you explain it to your manager?',
      'Pitch one improvement your team should adopt this month.',
    ],
  },
  'client-update': {
    'en-IN': [
      'Explain a delay to the client with a new timeline and next steps.',
      'Convince the client why your recommended approach is the right one.',
      'Summarize this week’s progress in under a minute.',
    ],
  },
};

export function getPrompts(lang: LangCode, scenario: ScenarioId): string[] {
  const scenarioBank = SCENARIO_PROMPTS[scenario]?.[lang];
  if (scenarioBank && scenarioBank.length) return scenarioBank;
  return PROMPTS[lang];
}

export function getRole(scenario: ScenarioId): Role {
  const role = ROLES.find((r) => r.scenarios.some((s) => s.id === scenario));
  return role ? role.id : 'student';
}

/** Filler words across English + Hindi + major Indic languages (romanized + native). */
export const FILLER_WORDS: string[] = [
  // English
  'um', 'uh', 'hmm', 'er', 'ah',
  'like', 'actually', 'basically', 'literally', 'you know', 'i mean', 'sort of', 'kind of', 'right',
  // Hindi / Hinglish
  'matlab', 'haan', 'haan ji', 'wo', 'woh', 'yaani', 'achha', 'toh', 'bas', 'sahi hai',
  // Gujarati
  'jem ke', 'em ke', 'kai ke', 'ane', 'sere', 'evu ke',
  // Marathi
  'mhanje', 'asa ke', 'ani', 'mahnoon', 'ttya',
  // Tamil
  'mari', 'appdi', 'seri', 'enna', 'athan',
  // Telugu
  'ante', 'mari', 'ala', 'kada', 'emiti',
  // Kannada
  'anthaa', 'adre', 'sari', 'yeno',
  // Bengali
  'mane', 'thik', 'obosshoi', 'tahole',
  // Punjabi
  'matlab', 'haan ji', 'ki pta', 'challo',
];
