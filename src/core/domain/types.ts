import { z } from 'zod';

export type LanguageCode = 'zh' | 'en' | 'ko' | 'ja';
export type TrackStatus = 'active' | 'coming_soon';
export type ScriptType = 'logographic' | 'alphabetic' | 'featural' | 'mixed';
export type ToneNumber = 1 | 2 | 3 | 4 | 5;
export type HanziFontMode = 'serif' | 'sans' | 'kai';
export type ReadingFontScale = 'sm' | 'md' | 'lg';
export type AudioRate = 0.75 | 1.0 | 1.15;

export interface LanguageCapabilities {
  hasPhoneticRuby: boolean;
  hasToneSystem: boolean;
  hasRadicalAnatomy: boolean;
  hasStrokePractice: boolean;
  speechLocale: string;
}

export interface RoadmapPillar {
  index: string;
  title: string;
  subtitle: string;
  details: string[];
}

export interface LanguageTrackMeta {
  code: LanguageCode;
  nameVi: string;
  nativeName: string;
  sealGlyph: string;
  watermarkGlyph: string;
  accentLabel: string;
  accentHexLight: string;
  scriptType: ScriptType;
  proficiencyScale: string;
  status: TrackStatus;
  phaseTag: string;
  tagline: string;
  capabilities: LanguageCapabilities;
  roadmapPillars: RoadmapPillar[];
}

/* ---------- Chinese Domain Types ---------- */

export interface CharacterComponentPart {
  glyph: string;
  nameVi: string;
  meaningVi: string;
  role: 'semantic' | 'phonetic' | 'structural';
}

export interface CharacterDecomposition {
  glyph: string;
  pinyin: string;
  tone: ToneNumber;
  sinoVietnamese: string;
  meaningVi: string;
  strokeCount: number;
  radical: string;
  radicalNameVi: string;
  mnemonicVi: string;
  components: CharacterComponentPart[];
}

export interface VocabEntry {
  id: string;
  languageCode: LanguageCode;
  levelCode: string;
  unitId?: string;
  hanzi: string;
  pinyin: string;
  tones: ToneNumber[];
  sinoVietnamese: string;
  meaningVi: string;
  partOfSpeech: string;
  toneSandhiNote?: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleVi: string;
  characters: CharacterDecomposition[];
}

export interface RadicalEntry {
  id: string;
  symbol: string;
  variant?: string;
  nameVi: string;
  sinoVietnamese: string;
  meaningVi: string;
  strokeCount: number;
  category: 'Con người' | 'Giao tiếp' | 'Tự nhiên' | 'Cảm xúc';
  visualLogicVi: string;
  exampleWords: Array<{
    vocabId: string;
    hanzi: string;
    pinyin: string;
    sinoVietnamese: string;
    meaningVi: string;
  }>;
}

export interface SegmentedToken {
  surface: string;
  pinyin?: string;
  tones?: ToneNumber[];
  vocabId?: string;
  isPunctuation?: boolean;
}

export interface GradedParagraph {
  id: string;
  tokens: SegmentedToken[];
  fullText: string;
  translationVi: string;
}

export interface GradedText {
  id: string;
  code: string;
  levelCode: string;
  titleVi: string;
  titleHanzi: string;
  titlePinyin: string;
  topic: string;
  estimatedMinutes: number;
  characterCount: number;
  knownCoveragePercent: number;
  recommendedAfter: string;
  introVi: string;
  paragraphs: GradedParagraph[];
  focusNotes: Array<{
    term: string;
    noteVi: string;
  }>;
}

export interface DialogueLine {
  speaker: string;
  speakerRole: string;
  tokens: SegmentedToken[];
  fullText: string;
  translationVi: string;
}

export interface GrammarFormulaBlock {
  label: string;
  accent?: boolean;
}

export interface GrammarPattern {
  id: string;
  titleVi: string;
  formulaBlocks: GrammarFormulaBlock[];
  explanationVi: string;
  contrastiveNoteVi: string;
  examples: Array<{
    hanzi: string;
    pinyin: string;
    translationVi: string;
    tokens: SegmentedToken[];
  }>;
}

export interface LessonQuizQuestion {
  id: string;
  type: 'meaning' | 'hanzi_blind' | 'radical' | 'word_order';
  promptVi: string;
  stimulusHanzi?: string;
  stimulusPinyin?: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface LessonUnit {
  id: string;
  order: number;
  code: string;
  levelCode: string;
  titleVi: string;
  titleHanzi: string;
  subtitleVi: string;
  estimatedMinutes: number;
  status: 'available' | 'upcoming';
  objectives: string[];
  toneRuleNote?: string;
  dialogue: DialogueLine[];
  vocabIds: string[];
  grammar: GrammarPattern[];
  quiz: LessonQuizQuestion[];
}

/* ---------- English Domain Types ---------- */

export type EnglishRegister = 'Formal' | 'Neutral' | 'Spoken';
export type EnglishAccent = 'en-US' | 'en-GB';
export type TimelineDiagramType =
  | 'present_simple'
  | 'present_continuous'
  | 'past_simple'
  | 'present_perfect'
  | 'past_continuous'
  | 'past_perfect'
  | 'present_perfect_continuous'
  | 'conditional_branch'
  | 'certainty_scale';

export interface SyllablePart {
  text: string;
  stressed?: boolean;
}

export interface MorphemePart {
  piece: string;
  role: 'prefix' | 'root' | 'suffix';
  origin?: string;
  meaningVi: string;
}

export interface EnglishClozePrompt {
  sentence: string;
  answer: string;
  acceptedAnswers?: string[];
  hintVi?: string;
}

export interface EnglishVocabEntry {
  id: string;
  levelCode: string;
  unitId?: string;
  word: string;
  ipaUs: string;
  ipaUk?: string;
  syllables: SyllablePart[];
  partOfSpeech: string;
  register: EnglishRegister;
  meaningVi: string;
  collocations: Array<{
    phrase: string;
    meaningVi: string;
  }>;
  morphemes: MorphemePart[];
  wordFamily: string[];
  contrastiveNoteVi?: string;
  exampleEn: string;
  exampleVi: string;
  cloze?: EnglishClozePrompt;
  isNgsl?: boolean;
  ngslRank?: number;
  isNawl?: boolean;
  nawlRank?: number;
  isNgslSpoken?: boolean;
  ngslSpokenRank?: number;
  isBsl?: boolean;
  isTsl?: boolean;
  source?: 'curated' | 'lexicon';
}

export interface MinimalPairEntry {
  id: string;
  contrastLabel: string;
  category: 'Nguyên âm căng / lỏng' | 'Phụ âm dễ nhầm' | 'Âm cuối (Final Sounds)';
  left: { word: string; ipa: string; meaningVi: string };
  right: { word: string; ipa: string; meaningVi: string };
  articulationTipVi: string;
  vietnameseTrapVi: string;
}

export interface RootFamilyEntry {
  id: string;
  root: string;
  origin: 'Latin' | 'Greek';
  coreMeaningVi: string;
  visualLogicVi: string;
  derivedWords: Array<{
    vocabId?: string;
    word: string;
    breakdown: string;
    meaningVi: string;
  }>;
}

export interface EnglishSegment {
  text: string;
  ipa?: string;
  vocabId?: string;
  isCollocation?: boolean;
  isPunctuation?: boolean;
}

export interface EnglishGradedParagraph {
  id: string;
  segments: EnglishSegment[];
  fullText: string;
  translationVi: string;
}

export interface EnglishGradedText {
  id: string;
  code: string;
  levelCode: string;
  titleEn: string;
  titleVi: string;
  topic: string;
  estimatedMinutes: number;
  wordCount: number;
  knownCoveragePercent: number;
  recommendedAfter: string;
  introVi: string;
  paragraphs: EnglishGradedParagraph[];
  focusNotes: Array<{
    term: string;
    noteVi: string;
  }>;
  comprehension?: EnglishQuizQuestion[];
}

export interface EnglishDialogueLine {
  speaker: string;
  speakerRole: string;
  segments: EnglishSegment[];
  fullText: string;
  translationVi: string;
}

export interface EnglishGrammarPattern {
  id: string;
  titleVi: string;
  timelineType: TimelineDiagramType;
  timelineCaptionVi: string;
  formulaBlocks: GrammarFormulaBlock[];
  explanationVi: string;
  contrastiveNoteVi: string;
  examples: Array<{
    sentenceEn: string;
    translationVi: string;
    segments: EnglishSegment[];
  }>;
}

export interface EnglishQuizQuestion {
  id: string;
  promptVi: string;
  stimulusEn?: string;
  stimulusIpa?: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface EnglishLessonUnit {
  id: string;
  order: number;
  code: string;
  levelCode: string;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  estimatedMinutes: number;
  status: 'available' | 'upcoming';
  objectives: string[];
  focusCalloutVi?: string;
  dialogue: EnglishDialogueLine[];
  vocabIds: string[];
  grammar: EnglishGrammarPattern[];
  quiz: EnglishQuizQuestion[];
}

/* ---------- Persisted State & SRS Schemas ---------- */

export type SrsCardState = 'new' | 'learning' | 'review' | 'relearning' | 'mastered';
export type SrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export const SrsCardSchema = z.object({
  id: z.string().min(1),
  languageCode: z.enum(['zh', 'en', 'ko', 'ja']),
  vocabId: z.string().min(1),
  state: z.enum(['new', 'learning', 'review', 'relearning', 'mastered']),
  easeFactor: z.number().min(1.3).max(3.5),
  intervalDays: z.number().int().min(0),
  repetitions: z.number().int().min(0),
  lapses: z.number().int().min(0),
  isLeech: z.boolean(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lastReviewedAt: z.string().nullable(),
});

export type SrsCard = z.infer<typeof SrsCardSchema>;

export const LanguagePrefsSchema = z.object({
  showPinyin: z.boolean(),
  showToneColors: z.boolean(),
  showTranslation: z.boolean(),
  readingFontScale: z.enum(['sm', 'md', 'lg']),
  hanziFontMode: z.enum(['serif', 'sans', 'kai']),
  audioRate: z.union([z.literal(0.75), z.literal(1.0), z.literal(1.15)]),
  englishAccent: z.enum(['en-US', 'en-GB']).optional().default('en-US'),
});

export type LanguagePrefs = z.infer<typeof LanguagePrefsSchema>;

const LanguageCodeEnum = z.enum(['zh', 'en', 'ko', 'ja']);

function createByLangSchema<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    zh: valueSchema,
    en: valueSchema,
    ko: valueSchema,
    ja: valueSchema,
  });
}

export const AiAccountSettingsSchema = z.object({
  geminiApiKey: z.string().optional(),
  geminiModel: z.string().optional(),
});

export type AiAccountSettings = z.infer<typeof AiAccountSettingsSchema>;

export const CustomVocabDeckSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  vocabIds: z.array(z.string()),
  createdAt: z.string(),
});

export type CustomVocabDeck = z.infer<typeof CustomVocabDeckSchema>;

export const DailyMissionProgressSchema = z.object({
  srsDone: z.boolean().optional(),
  activeVocabDone: z.boolean().optional(),
  speakingDone: z.boolean().optional(),
});

export type DailyMissionProgress = z.infer<typeof DailyMissionProgressSchema>;

export const PersistedAppDataSchema = z.object({
  schemaVersion: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  updatedAt: z.string(),
  activeLang: LanguageCodeEnum,
  prefsByLang: createByLangSchema(LanguagePrefsSchema),
  srsByLang: createByLangSchema(z.array(SrsCardSchema)),
  completedLessonsByLang: createByLangSchema(z.array(z.string())),
  quizScoresByLang: createByLangSchema(z.record(z.string(), z.number())),
  interestedTracks: z.array(LanguageCodeEnum),
  activityByDate: z.record(z.string(), z.number()).optional(),
  readReadingsByLang: createByLangSchema(z.record(z.string(), z.number())).optional(),
  aiSettings: AiAccountSettingsSchema.optional(),
  customDecksEn: z.array(CustomVocabDeckSchema).optional(),
  dailyMissionByDate: z.record(z.string(), DailyMissionProgressSchema).optional(),
});

export type PersistedAppData = z.infer<typeof PersistedAppDataSchema>;
