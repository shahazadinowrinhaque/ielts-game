export const EXAM_DATE = "2026-12-11";
export const EXAM_LABEL = "11 December 2026";
export const TARGET_BAND = 7;
export const DEFAULT_MODEL = "claude-sonnet-5-5";
export const SAVE_KEY = "ielts-quest-save-v1";
export const KEY_STORAGE = "ielts-quest-api-key";

export type Skill = "speaking" | "listening" | "reading" | "writing";
export type ThemeId = "ferry" | "lanterns" | "monsoon" | "tea";
export type Slot = "hat" | "glasses" | "scarf" | "pen";

export interface LevelDef {
  id: string;
  skill: Skill;
  order: number;
  boss: boolean;
  title: string;
  blurb: string;
  minutes: number;
  kind: LevelKind;
}

export type LevelKind =
  | "speaking"
  | "listening"
  | "reading"
  | "writing-choice"
  | "writing-para"
  | "writing-essay";

export interface Line {
  speaker: string;
  text: string;
}

export interface SpeakPrompt {
  type: "part1" | "part3";
  prompt: string;
  tip: string;
  tipBn: string;
  seconds: number;
  model: string;
}

export interface SpeakCue {
  type: "part2";
  topic: string;
  points: string[];
  prep: number;
  talk: number;
  tip: string;
  tipBn: string;
  model: string;
}

export interface SpeakBomb {
  type: "bomb";
  prompt: string;
  words: string[];
  seconds: number;
  tip: string;
  tipBn: string;
}

export interface UpgradeItem {
  id: string;
  band5: string;
  hint: string;
  hintBn: string;
}

export interface SpeakUpgrade {
  type: "upgrade";
  items: UpgradeItem[];
}

export interface SpeakDontStop {
  type: "dontstop";
  prompt: string;
  seconds: number;
  tip: string;
  tipBn: string;
}

export type SpeakStage = SpeakPrompt | SpeakCue | SpeakBomb | SpeakUpgrade | SpeakDontStop;

export interface SpeakingLevel {
  kind: "speaking";
  intro: string;
  stages: SpeakStage[];
}

export interface FormField {
  id: string;
  label: string;
  answer: string;
  accept?: string[];
}

export interface Mcq {
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
  explainBn: string;
}

export interface MapPlace {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface MapQuestion {
  prompt: string;
  answer: string;
  explain: string;
  explainBn: string;
}

export interface SpeedItem {
  spoken: string;
  answer: string;
  accept?: string[];
  kind: "number" | "date" | "spelling" | "code";
}

export interface ListenForm {
  type: "form";
  title: string;
  script: Line[];
  replays: number;
  fields: FormField[];
}

export interface ListenMcq {
  type: "mcq";
  title: string;
  script: Line[];
  replays: number;
  questions: Mcq[];
}

export interface ListenMap {
  type: "map";
  title: string;
  script: Line[];
  replays: number;
  places: MapPlace[];
  questions: MapQuestion[];
}

export interface ListenSpeed {
  type: "speed";
  title: string;
  items: SpeedItem[];
}

export type ListenSection = ListenForm | ListenMcq | ListenMap | ListenSpeed;

export interface ListeningLevel {
  kind: "listening";
  intro: string;
  sections: ListenSection[];
}

export interface ReadQuestion {
  type: "tfng" | "mcq" | "gap";
  prompt: string;
  options?: string[];
  answer: number | string;
  accept?: string[];
  explain: string;
  explainBn: string;
}

export interface ReadingLevel {
  kind: "reading";
  intro: string;
  title: string;
  source: string;
  passage: string;
  timedSeconds?: number;
  questions: ReadQuestion[];
  vocab?: Mcq[];
}

export interface ChoiceLevel {
  kind: "writing-choice";
  intro: string;
  items: Mcq[];
}

export interface ParaItem {
  source: string;
  groups: string[][];
  minWords: number;
  explain: string;
  explainBn: string;
}

export interface ParaLevel {
  kind: "writing-para";
  intro: string;
  fixes: Mcq[];
  paraphrases: ParaItem[];
}

export interface ChartSpec {
  title: string;
  unit: string;
  note: string;
  categories: string[];
  series: { name: string; values: number[] }[];
}

export interface EssayLevel {
  kind: "writing-essay";
  intro: string;
  task: 1 | 2;
  prompt: string;
  minutes: number;
  minWords: number;
  targetWords: number;
  chart?: ChartSpec;
  dataWords?: string[];
  model: string;
}

export type LevelPayload = SpeakingLevel | ListeningLevel | ReadingLevel | ChoiceLevel | ParaLevel | EssayLevel;

export interface ReviewItem {
  prompt: string;
  yours: string;
  correct: string;
  ok: boolean;
  explain?: string;
  explainBn?: string;
}

export interface Mistake {
  excerpt: string;
  issue: string;
  better: string;
}

export interface ExaminerReport {
  source: "claude" | "offline";
  band: number;
  criteria: { name: string; band: number }[];
  strength: string;
  fix: string;
  upgrade: string;
  bangla: string;
  mistakes: Mistake[];
  pronunciationNote?: string;
  notice?: string;
}

export interface AttemptInput {
  levelId: string;
  percent: number;
  maxCombo: number;
  forgiving: boolean;
  summary: string;
  review?: ReviewItem[];
  report?: ExaminerReport;
  speakSeconds?: number;
  listeningHigh?: boolean;
  writingDone?: boolean;
  dontStop?: boolean;
}

export interface QuestView {
  id: string;
  title: string;
  detail: string;
  progress: number;
  target: number;
  done: boolean;
  reward: number;
}

export interface ResultView {
  levelId: string;
  percent: number;
  stars: 0 | 1 | 2 | 3;
  xp: number;
  coins: number;
  maxCombo: number;
  forgiving: boolean;
  summary: string;
  review: ReviewItem[];
  report?: ExaminerReport;
  newBadges: string[];
  streak: number;
  streakNote?: string;
  level: number;
  levelledUp: boolean;
  bestStars: number;
  band?: number;
  questBonus: number;
}

export interface Equipped {
  hat: string | null;
  glasses: string | null;
  scarf: string | null;
  pen: string | null;
}

export interface DailyState {
  date: string;
  levels: number;
  stars: number;
  speakSeconds: number;
  listenEight: number;
  combo: number;
  writing: number;
  claimed: string[];
}

export interface SaveData {
  version: 1;
  welcomed: boolean;
  xp: number;
  coins: number;
  streak: number;
  lastPlayDate: string | null;
  streakFreezes: number;
  owned: string[];
  equipped: Equipped;
  theme: ThemeId;
  stars: Record<string, number>;
  bestPercent: Record<string, number>;
  bands: Record<Skill, number>;
  badges: string[];
  stats: {
    speakSeconds: number;
    levelsCleared: number;
    duelsWon: number;
    duelsPlayed: number;
    coinsEarned: number;
    perfects: number;
    maxCombo: number;
    bosses: string[];
    regionsPlayed: Skill[];
    banglaOn: boolean;
  };
  daily: DailyState;
  settings: {
    bangla: boolean;
    sound: boolean;
    model: string;
  };
}

export interface ShopItem {
  id: string;
  name: string;
  cost: number;
  blurb: string;
  slot: Slot | "freeze" | "theme";
  theme?: ThemeId;
}

export interface BadgeDef {
  id: string;
  name: string;
  desc: string;
}
