import type {
  AttemptInput,
  BadgeDef,
  DailyState,
  ExaminerReport,
  LevelDef,
  QuestView,
  ResultView,
  SaveData,
  ShopItem,
  Skill,
  ThemeId,
} from "./types.ts";
import { DEFAULT_MODEL, EXAM_DATE } from "./types.ts";

export const REGIONS: { skill: Skill; name: string; kicker: string; tagline: string }[] = [
  { skill: "speaking", name: "Speaking Mountains", kicker: "Voice trail", tagline: "Say it out loud. The peaks answer back." },
  { skill: "listening", name: "Listening River", kicker: "Catch the current", tagline: "Details float past once. Be ready." },
  { skill: "reading", name: "Reading Forest", kicker: "Find the path", tagline: "The answer is already in the trees." },
  { skill: "writing", name: "Writing Castle", kicker: "Build it", tagline: "One clear paragraph holds the gate." },
];

export const BADGES: BadgeDef[] = [
  { id: "first-star", name: "First footprint", desc: "Earn a star on any trail" },
  { id: "streak-3", name: "Three-day flame", desc: "Keep a 3-day streak" },
  { id: "streak-7", name: "Week of fire", desc: "Keep a 7-day streak" },
  { id: "cartographer", name: "Cartographer", desc: "Train in all four regions" },
  { id: "boss", name: "Boss slayer", desc: "Win any boss battle" },
  { id: "all-bosses", name: "Four thrones", desc: "Win every boss battle" },
  { id: "perfect", name: "Clean sheet", desc: "Earn 3 stars on a level" },
  { id: "band-65", name: "Climbing", desc: "Reach 6.5 on any skill meter" },
  { id: "band-7", name: "Band 7 glow", desc: "Reach 7.0 on any skill meter" },
  { id: "duel", name: "Household champion", desc: "Win a duel" },
  { id: "shopper", name: "Market day", desc: "Buy something in the shop" },
  { id: "linguist", name: "দুই ভাষা", desc: "Turn on Bengali explanations" },
  { id: "rich", name: "Coin purse", desc: "Earn 100 coins" },
  { id: "talker", name: "Didn't stop", desc: "Finish Don't stop talking" },
];

export const SHOP: ShopItem[] = [
  { id: "ferry", name: "Ferry dawn", cost: 0, blurb: "River blue and brass. The trail you started on.", slot: "theme", theme: "ferry" },
  { id: "cap", name: "Monsoon cap", cost: 40, blurb: "For site visits that start before the rain stops.", slot: "hat" },
  { id: "glasses", name: "Planner glasses", cost: 50, blurb: "They do not add half a band. Wear them anyway.", slot: "glasses" },
  { id: "scarf", name: "River scarf", cost: 60, blurb: "Teal, like the Buriganga on a generous morning.", slot: "scarf" },
  { id: "pen", name: "Brass pen", cost: 45, blurb: "A lucky pen for Task 2. It still needs your ideas.", slot: "pen" },
  { id: "freeze", name: "Streak freeze", cost: 35, blurb: "Saves one missed day. You can hold two.", slot: "freeze" },
  { id: "theme-lanterns", name: "Old Dhaka lanterns", cost: 80, blurb: "Amber light for late study.", slot: "theme", theme: "lanterns" },
  { id: "theme-monsoon", name: "Monsoon ink", cost: 80, blurb: "Green-black clouds and a bright river.", slot: "theme", theme: "monsoon" },
  { id: "theme-tea", name: "Tea stall morning", cost: 70, blurb: "Paper-bright, for drills in daylight.", slot: "theme", theme: "tea" },
];

const QUEST_POOL = [
  { id: "clear", title: "Clear any trail", detail: "Finish one level", metric: "levels", target: 1, reward: 22 },
  { id: "stars", title: "Collect 4 stars", detail: "Stars from today's rounds", metric: "stars", target: 4, reward: 28 },
  { id: "speak", title: "Talk for 2 minutes", detail: "Speaking time today", metric: "speakSeconds", target: 120, reward: 30 },
  { id: "listen", title: "Get 8/10 in listening", detail: "80% or better on a listening round", metric: "listenEight", target: 1, reward: 32 },
  { id: "combo", title: "Build a 4-combo", detail: "Four correct answers in a row", metric: "combo", target: 4, reward: 20 },
  { id: "write", title: "Write something real", detail: "Finish a writing round", metric: "writing", target: 1, reward: 26 },
] as const;

const ERRORS: { re: RegExp; issue: string; better: string }[] = [
  { re: /\bpeoples\b/i, issue: "“Peoples” is not the usual plural of people.", better: "people" },
  { re: /\b(informations|equipments|advices|furnitures)\b/i, issue: "That noun is uncountable in English.", better: "information / equipment / advice / furniture" },
  { re: /\bdiscuss about\b/i, issue: "“Discuss” already means talk about.", better: "discuss" },
  { re: /\breturn back\b/i, issue: "“Return” already means go back.", better: "return" },
  { re: /\bmore (better|easier|worse)\b/i, issue: "Don’t pair “more” with a comparative.", better: "better / easier / worse" },
  { re: /\bin the other hand\b/i, issue: "The phrase is “on the other hand”.", better: "on the other hand" },
  { re: /\bdespite of\b/i, issue: "Use “despite” or “in spite of”, not both.", better: "despite" },
  { re: /\bshould to\b/i, issue: "After “should”, use the base verb.", better: "should invest" },
  { re: /\bdepend of\b/i, issue: "The preposition is “on”.", better: "depend on" },
  { re: /\ba important\b/i, issue: "Use “an” before a vowel sound.", better: "an important" },
  { re: /\bchildrens\b/i, issue: "The plural is “children”.", better: "children" },
];

export function todayISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  const ua = Date.UTC(ay, (am ?? 1) - 1, ad);
  const ub = Date.UTC(by, (bm ?? 1) - 1, bd);
  return Math.round((ub - ua) / 86_400_000);
}

export function daysUntilExam(today = todayISO()): number {
  return daysBetween(today, EXAM_DATE);
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\./g, "")
    .replace(/[^a-z0-9:'+\s/-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function answersMatch(given: string, expected: string, alts: string[] = []): boolean {
  const forms = (value: string) => {
    const base = normalize(value);
    return [base, base.replace(/[\s-]/g, "")].filter((item) => item.length > 0);
  };
  const got = forms(given);
  if (got.length === 0) return false;
  return [expected, ...alts].some((option) => {
    const want = forms(option);
    return got.some((item) => want.includes(item));
  });
}

export function roundBand(value: number): number {
  if (!Number.isFinite(value)) return 5;
  return Math.round(Math.min(9, Math.max(0, value)) * 2) / 2;
}

export function displayBand(value: number): string {
  if (!Number.isFinite(value)) return "5.0";
  return (Math.round(Math.min(9, Math.max(0, value)) * 10) / 10).toFixed(1);
}

export function blendBand(current: number, sample: number): number {
  const blended = current * 0.72 + sample * 0.28;
  return Math.round(Math.min(9, Math.max(4, blended)) * 10) / 10;
}

export function percentFromBand(band: number): number {
  return Math.round(Math.min(100, Math.max(0, (band - 4) * 15 + 40)));
}

export function bandFromPercent(percent: number): number {
  return roundBand(4 + (Math.min(100, Math.max(0, percent)) / 100) * 4);
}

export function starsFor(percent: number): 0 | 1 | 2 | 3 {
  if (percent < 20) return 0;
  if (percent >= 85) return 3;
  if (percent >= 65) return 2;
  return 1;
}

export function levelProgress(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  let rest = Math.max(0, xp);
  let need = 50;
  while (rest >= need && level < 80) {
    rest -= need;
    level += 1;
    need = 50 + (level - 1) * 25;
  }
  return { level, into: rest, need };
}

export function isUnlocked(level: LevelDef, stars: Record<string, number>, levels: LevelDef[]): boolean {
  if (level.order <= 1) return true;
  const previous = levels.find((item) => item.skill === level.skill && item.order === level.order - 1);
  if (!previous) return true;
  return (stars[previous.id] ?? 0) >= 1;
}

export function visibleStreak(streak: number, last: string | null, freezes: number, today: string): number {
  if (!last || streak <= 0) return 0;
  const gap = daysBetween(last, today);
  if (gap <= 1) return streak;
  if (freezes >= gap - 1) return streak;
  return 0;
}

export function nextStreak(streak: number, last: string | null, freezes: number, today: string) {
  if (last === today) return { streak, last: today, freezes, saved: false, broke: false };
  if (!last) return { streak: 1, last: today, freezes, saved: false, broke: false };
  const gap = daysBetween(last, today);
  if (gap === 1) return { streak: streak + 1, last: today, freezes, saved: false, broke: false };
  const missed = Math.max(0, gap - 1);
  if (freezes >= missed && streak > 0) {
    return { streak: streak + 1, last: today, freezes: freezes - missed, saved: true, broke: false };
  }
  return { streak: 1, last: today, freezes: 0, saved: false, broke: streak > 0 };
}

export function rewardsFor(opts: { percent: number; boss: boolean; maxCombo: number; forgiving: boolean; firstClear: boolean }) {
  const stars = starsFor(opts.percent);
  if (stars === 0) return { stars, xp: 0, coins: 0 };
  let xp = [0, 28, 46, 70][stars] ?? 28;
  let coins = [0, 16, 32, 52][stars] ?? 16;
  if (opts.boss) {
    xp = Math.round(xp * 1.5);
    coins = Math.round(coins * 1.5);
  }
  let mult = 1;
  if (opts.maxCombo >= 5) mult = 2;
  else if (opts.maxCombo >= 3) mult = 1.5;
  if (opts.forgiving) mult *= 0.5;
  coins = Math.max(4, Math.round(coins * mult));
  if (!opts.firstClear) {
    coins = Math.max(4, Math.round(coins * 0.4));
    xp = Math.max(8, Math.round(xp * 0.45));
  }
  if (opts.forgiving) xp = Math.max(8, Math.round(xp * 0.85));
  return { stars, xp, coins };
}

function hash(text: string): number {
  let h = 2166136261;
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function questsForDate(date: string) {
  let x = hash(date) || 1;
  const picked: number[] = [];
  while (picked.length < 3) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const index = x % QUEST_POOL.length;
    if (!picked.includes(index)) picked.push(index);
  }
  return picked.map((index) => QUEST_POOL[index]!);
}

export function emptyDaily(date: string): DailyState {
  return { date, levels: 0, stars: 0, speakSeconds: 0, listenEight: 0, combo: 0, writing: 0, claimed: [] };
}

export function freshSave(today = todayISO()): SaveData {
  return {
    version: 1,
    welcomed: false,
    xp: 0,
    coins: 0,
    streak: 0,
    lastPlayDate: null,
    streakFreezes: 0,
    owned: ["ferry"],
    equipped: { hat: null, glasses: null, scarf: null, pen: null },
    theme: "ferry",
    stars: {},
    bestPercent: {},
    bands: { speaking: 5, listening: 5, reading: 5, writing: 5 },
    badges: [],
    stats: {
      speakSeconds: 0,
      levelsCleared: 0,
      duelsWon: 0,
      duelsPlayed: 0,
      coinsEarned: 0,
      perfects: 0,
      maxCombo: 0,
      bosses: [],
      regionsPlayed: [],
      banglaOn: false,
    },
    daily: emptyDaily(today),
    settings: { bangla: false, sound: true, model: DEFAULT_MODEL },
  };
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function sanitizeSave(raw: unknown, today = todayISO()): SaveData | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as Partial<SaveData>;
  if (input.version !== 1) return null;
  const base = freshSave(today);
  const bands = { ...base.bands };
  if (input.bands && typeof input.bands === "object") {
    for (const skill of ["speaking", "listening", "reading", "writing"] as const) {
      bands[skill] = Math.min(9, Math.max(4, asNumber(input.bands[skill], 5)));
    }
  }
  const daily = input.daily && input.daily.date === today ? { ...emptyDaily(today), ...input.daily, date: today } : emptyDaily(today);
  const theme: ThemeId = input.theme === "lanterns" || input.theme === "monsoon" || input.theme === "tea" || input.theme === "ferry" ? input.theme : "ferry";
  return {
    version: 1,
    welcomed: Boolean(input.welcomed),
    xp: Math.max(0, Math.min(1_000_000, asNumber(input.xp, 0))),
    coins: Math.max(0, Math.min(1_000_000, asNumber(input.coins, 0))),
    streak: Math.max(0, Math.min(5000, asNumber(input.streak, 0))),
    lastPlayDate: typeof input.lastPlayDate === "string" ? input.lastPlayDate : null,
    streakFreezes: Math.max(0, Math.min(2, asNumber(input.streakFreezes, 0))),
    owned: Array.isArray(input.owned) ? input.owned.filter((item) => typeof item === "string") : ["ferry"],
    equipped: {
      hat: input.equipped?.hat ?? null,
      glasses: input.equipped?.glasses ?? null,
      scarf: input.equipped?.scarf ?? null,
      pen: input.equipped?.pen ?? null,
    },
    theme,
    stars: input.stars && typeof input.stars === "object" ? input.stars : {},
    bestPercent: input.bestPercent && typeof input.bestPercent === "object" ? input.bestPercent : {},
    bands,
    badges: Array.isArray(input.badges) ? input.badges.filter((item) => typeof item === "string") : [],
    stats: { ...base.stats, ...(input.stats ?? {}) },
    daily,
    settings: {
      bangla: Boolean(input.settings?.bangla),
      sound: input.settings?.sound !== false,
      model: typeof input.settings?.model === "string" && input.settings.model.trim() ? input.settings.model.trim() : DEFAULT_MODEL,
    },
  };
}

export function questViews(save: SaveData, today = todayISO()): QuestView[] {
  const daily = save.daily.date === today ? save.daily : emptyDaily(today);
  return questsForDate(today).map((quest) => {
    const progress =
      quest.metric === "levels" ? daily.levels :
      quest.metric === "stars" ? daily.stars :
      quest.metric === "speakSeconds" ? daily.speakSeconds :
      quest.metric === "listenEight" ? daily.listenEight :
      quest.metric === "combo" ? daily.combo :
      daily.writing;
    return {
      id: quest.id,
      title: quest.title,
      detail: quest.detail,
      progress: Math.min(quest.target, progress),
      target: quest.target,
      done: progress >= quest.target,
      reward: quest.reward,
    };
  });
}

export function findErrors(text: string) {
  return ERRORS.filter((item) => item.re.test(text)).slice(0, 4);
}

export function upgradePasses(original: string, rewrite: string): boolean {
  const next = normalize(rewrite);
  if (wordCount(rewrite) < Math.max(8, wordCount(original) + 3)) return false;
  if (next === normalize(original)) return false;
  if (findErrors(rewrite).length > 0) return false;
  return /\b(because|although|though|which|while|whereas|therefore|however|unless|despite|so that)\b/i.test(rewrite);
}

export function paraphrasePasses(source: string, attempt: string, groups: string[][], minWords: number): boolean {
  if (wordCount(attempt) < minWords) return false;
  const attemptNorm = normalize(attempt);
  const sourceNorm = normalize(source);
  if (!attemptNorm || attemptNorm === sourceNorm) return false;
  const sourceWords = sourceNorm.split(" ");
  for (let i = 0; i <= sourceWords.length - 4; i += 1) {
    const gram = sourceWords.slice(i, i + 4).join(" ");
    if (` ${attemptNorm} `.includes(` ${gram} `)) return false;
  }
  return groups.every((group) => group.some((word) => attemptNorm.includes(normalize(word))));
}

function criterion(name: string, band: number) {
  return { name, band: roundBand(band) };
}

export function scoreSpeech(transcript: string, targets: string[] = [], model = ""): ExaminerReport {
  const text = transcript.trim();
  const words = wordCount(text);
  const tokens = text.split(/\s+/).filter(Boolean);
  const unique = new Set(tokens.map((word) => word.toLowerCase().replace(/[^a-z]/g, ""))).size;
  const fillers = (text.match(/\b(um+|uh+|erm|er+|like|you know)\b/gi) ?? []).length;
  const sentences = text.split(/[.!?]+/).map((item) => item.trim()).filter(Boolean);
  const longOnes = sentences.filter((item) => wordCount(item) >= 12).length;
  const hits = targets.filter((target) => text.toLowerCase().includes(target.toLowerCase()));
  const mistakes = findErrors(text).map((item) => ({
    excerpt: (text.match(item.re) ?? [""])[0] ?? "",
    issue: item.issue,
    better: item.better,
  }));

  let band = 5;
  if (words >= 40) band += 0.5;
  if (words >= 80) band += 0.5;
  if (words >= 120) band += 0.5;
  if (words > 0 && unique / words >= 0.55) band += 0.5;
  if (longOnes >= 1) band += 0.5;
  if (fillers >= 4) band -= 0.5;
  if (words < 25) band -= 1;
  if (targets.length > 0 && hits.length === targets.length) band += 0.5;
  if (targets.length > 0 && hits.length === 0) band -= 0.5;
  if (mistakes.length >= 2) band -= 0.5;
  band = roundBand(band);

  let strength = "You answered the question directly.";
  let fix = "Add one reason and one concrete example from Dhaka or your work.";
  let bangla = "প্রশ্নের সরাসরি উত্তর দাও, তারপর একটা কারণ আর একটা ছোট উদাহরণ যোগ করো।";
  if (words >= 80 && longOnes >= 1) {
    strength = "You kept going and joined ideas into longer sentences.";
    fix = "Now swap one common word for a more precise one, such as “intermittent”, “coverage”, or “maintain”.";
    bangla = "তুমি বাক্য লম্বা করতে পারছ। এখন একটা সাধারণ শব্দের জায়গায় আরও নির্দিষ্ট শব্দ বসাও।";
  } else if (words < 30) {
    strength = "You started. That is the hard part.";
    fix = "Aim for four sentences: answer, reason, example, and a short result.";
    bangla = "চারটা বাক্য বলো: উত্তর, কারণ, উদাহরণ, আর ফলাফল।";
  } else if (fillers >= 3) {
    strength = "The ideas are there under the pauses.";
    fix = "Replace “um” with a one-second silence, then the next sentence.";
    bangla = "“um” এর বদলে এক সেকেন্ড চুপ করে পরের বাক্য শুরু করো।";
  }
  if (targets.length > 0 && hits.length < targets.length) {
    const missing = targets.filter((target) => !hits.includes(target));
    fix = `Use the missing word${missing.length > 1 ? "s" : ""} naturally: ${missing.join(", ")}.`;
    bangla = `এই শব্দগুলো স্বাভাবিক বাক্যে বসাও: ${missing.join(", ")}।`;
  }

  return {
    source: "offline",
    band,
    criteria: [
      criterion("Fluency & coherence", band + (longOnes > 0 ? 0 : -0.5)),
      criterion("Lexical resource", band + (unique / Math.max(1, words) >= 0.6 ? 0.5 : 0)),
      criterion("Grammar", band + (mistakes.length === 0 ? 0 : -0.5)),
    ],
    strength,
    fix,
    upgrade: model || "In Dhaka, the supply is often intermittent, which means households store water overnight and need covered containers.",
    bangla,
    mistakes,
    pronunciationNote: "Pronunciation cannot be judged from a transcript. Record yourself once and listen for word stress.",
  };
}

export function scoreWriting(text: string, spec: { task: 1 | 2; minWords: number; targetWords: number; prompt: string; dataWords?: string[]; model: string }): ExaminerReport {
  const words = wordCount(text);
  const paragraphs = text.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean).length || (words > 0 ? 1 : 0);
  const linkers = (text.match(/\b(however|therefore|although|moreover|for example|in addition|on the other hand|as a result|whereas|because|which|while|despite)\b/gi) ?? []).length;
  const mistakes = findErrors(text).map((item) => ({
    excerpt: (text.match(item.re) ?? [""])[0] ?? "",
    issue: item.issue,
    better: item.better,
  }));
  const dataHits = (spec.dataWords ?? []).filter((word) => text.toLowerCase().includes(word.toLowerCase())).length;
  const ratio = words / Math.max(1, spec.targetWords);

  let task = 5;
  if (ratio >= 0.7) task += 0.5;
  if (ratio >= 1) task += 0.5;
  if (words < spec.minWords) task -= 1;
  if (spec.task === 1 && dataHits >= 3) task += 0.5;
  if (spec.task === 1 && dataHits === 0) task -= 0.5;
  if (spec.task === 2 && paragraphs >= 2) task += 0.5;

  let coherence = 4.5 + Math.min(2, linkers) * 0.5 + (paragraphs >= 2 ? 0.5 : 0);
  let lexical = 5 + (words > 20 && new Set(text.toLowerCase().split(/\W+/).filter(Boolean)).size / words > 0.45 ? 1 : 0);
  let grammar = 6 - mistakes.length * 0.5;
  if (words < 20) grammar = 4.5;
  task = roundBand(task);
  coherence = roundBand(coherence);
  lexical = roundBand(lexical);
  grammar = roundBand(grammar);
  const band = roundBand((task + coherence + lexical + grammar) / 4);

  const weakest = [
    ["Task response", task],
    ["Coherence", coherence],
    ["Lexical resource", lexical],
    ["Grammar", grammar],
  ].sort((a, b) => (a[1] as number) - (b[1] as number))[0]?.[0];

  const fix =
    weakest === "Task response"
      ? spec.task === 1
        ? "Quote at least three figures and say which change is the largest."
        : "Give both sides a clear paragraph, then your own view."
      : weakest === "Coherence"
        ? "Add a linker such as however, therefore, or for example, and start a new paragraph."
        : weakest === "Grammar"
          ? "Read once for the patterns this coach flags, then change one sentence."
          : "Replace a vague word (good, bad, things) with a precise one.";

  const bangla =
    weakest === "Task response"
      ? spec.task === 1
        ? "অন্তত তিনটা সংখ্যা লেখো, আর বলো কোন পরিবর্তনটা সবচেয়ে বড়।"
        : "দুই পক্ষের একটা করে অনুচ্ছেদ দাও, তারপর তোমার নিজের মত।"
      : weakest === "Coherence"
        ? "however, therefore, বা for example ব্যবহার করো, আর নতুন অনুচ্ছেদ শুরু করো।"
        : "একটা অস্পষ্ট শব্দ (good, bad) বদলে নির্দিষ্ট শব্দ বসাও।";

  return {
    source: "offline",
    band,
    criteria: [
      criterion(spec.task === 1 ? "Task achievement" : "Task response", task),
      criterion("Coherence & cohesion", coherence),
      criterion("Lexical resource", lexical),
      criterion("Grammar", grammar),
    ],
    strength: words >= spec.minWords ? "You produced a complete practice answer under the timer." : "You put words on the page. Length is the next lever.",
    fix,
    upgrade: spec.model,
    bangla,
    mistakes,
  };
}

function awardBadges(save: SaveData): string[] {
  const have = new Set(save.badges);
  const fresh: string[] = [];
  const give = (id: string, ok: boolean) => {
    if (ok && !have.has(id)) {
      have.add(id);
      fresh.push(id);
    }
  };
  give("first-star", Object.values(save.stars).some((value) => value >= 1));
  give("streak-3", save.streak >= 3);
  give("streak-7", save.streak >= 7);
  give("cartographer", new Set(save.stats.regionsPlayed).size >= 4);
  give("boss", save.stats.bosses.length >= 1);
  give("all-bosses", save.stats.bosses.length >= 4);
  give("perfect", save.stats.perfects >= 1);
  give("band-65", Object.values(save.bands).some((value) => value >= 6.5));
  give("band-7", Object.values(save.bands).some((value) => value >= 7));
  give("duel", save.stats.duelsWon >= 1);
  give("shopper", save.owned.some((id) => id !== "ferry") || save.streakFreezes > 0);
  give("linguist", save.stats.banglaOn);
  give("rich", save.stats.coinsEarned >= 100);
  return fresh;
}

export function applyAttempt(save: SaveData, attempt: AttemptInput, level: LevelDef, today = todayISO()): { save: SaveData; result: ResultView } {
  const beforeLevel = levelProgress(save.xp).level;
  const firstClear = (save.stars[level.id] ?? 0) === 0;
  const reward = rewardsFor({
    percent: attempt.percent,
    boss: level.boss,
    maxCombo: attempt.maxCombo,
    forgiving: attempt.forgiving,
    firstClear,
  });
  const streakStep = reward.stars > 0 ? nextStreak(save.streak, save.lastPlayDate, save.streakFreezes, today) : null;
  const sample = attempt.report ? attempt.report.band : bandFromPercent(attempt.percent);
  const bestStars = Math.max(0, Math.min(3, Math.max(save.stars[level.id] ?? 0, reward.stars))) as 0 | 1 | 2 | 3;
  const daily = save.daily.date === today ? { ...save.daily } : emptyDaily(today);
  if (reward.stars > 0) {
    daily.levels += 1;
    daily.stars += reward.stars;
  }
  daily.speakSeconds += Math.max(0, Math.round(attempt.speakSeconds ?? 0));
  if (attempt.listeningHigh) daily.listenEight += 1;
  daily.combo = Math.max(daily.combo, attempt.maxCombo);
  if (attempt.writingDone) daily.writing += 1;

  let coins = save.coins + reward.coins;
  let coinsEarned = save.stats.coinsEarned + reward.coins;
  const claimed = new Set(daily.claimed);
  const preview: SaveData = {
    ...save,
    coins,
    stats: { ...save.stats, coinsEarned },
    daily: { ...daily, claimed: [...claimed] },
  };
  for (const quest of questViews(preview, today)) {
    if (quest.done && !claimed.has(quest.id)) {
      claimed.add(quest.id);
      coins += quest.reward;
      coinsEarned += quest.reward;
    }
  }
  daily.claimed = [...claimed];

  const regions = save.stats.regionsPlayed.includes(level.skill) ? save.stats.regionsPlayed : [...save.stats.regionsPlayed, level.skill];
  const bosses = level.boss && reward.stars > 0 && !save.stats.bosses.includes(level.id) ? [...save.stats.bosses, level.id] : save.stats.bosses;

  const next: SaveData = {
    ...save,
    xp: save.xp + reward.xp,
    coins,
    streak: streakStep?.streak ?? save.streak,
    lastPlayDate: streakStep?.last ?? save.lastPlayDate,
    streakFreezes: streakStep?.freezes ?? save.streakFreezes,
    stars: { ...save.stars, [level.id]: bestStars },
    bestPercent: { ...save.bestPercent, [level.id]: Math.max(save.bestPercent[level.id] ?? 0, attempt.percent) },
    bands: { ...save.bands, [level.skill]: blendBand(save.bands[level.skill], sample) },
    stats: {
      ...save.stats,
      speakSeconds: save.stats.speakSeconds + Math.max(0, Math.round(attempt.speakSeconds ?? 0)),
      levelsCleared: save.stats.levelsCleared + (reward.stars > 0 ? 1 : 0),
      coinsEarned,
      perfects: save.stats.perfects + (reward.stars === 3 ? 1 : 0),
      maxCombo: Math.max(save.stats.maxCombo, attempt.maxCombo),
      bosses,
      regionsPlayed: regions,
    },
    daily,
  };
  const newBadges = awardBadges(next);
  next.badges = [...next.badges, ...newBadges];
  const after = levelProgress(next.xp);

  let streakNote: string | undefined;
  if (streakStep?.saved) streakNote = "A streak freeze kept the flame alive.";
  if (streakStep?.broke) streakNote = "New flame. Yesterday is gone, today counts.";
  if (streakStep && !streakStep.broke && !streakStep.saved && save.lastPlayDate !== today && reward.stars > 0) {
    streakNote = next.streak === 1 ? "The flame is lit." : `${next.streak} days alight.`;
  }

  return {
    save: next,
    result: {
      levelId: level.id,
      percent: attempt.percent,
      stars: reward.stars,
      xp: reward.xp,
      coins: reward.coins,
      maxCombo: attempt.maxCombo,
      forgiving: attempt.forgiving,
      summary: attempt.summary,
      review: attempt.review ?? [],
      report: attempt.report,
      newBadges,
      streak: visibleStreak(next.streak, next.lastPlayDate, next.streakFreezes, today),
      streakNote,
      level: after.level,
      levelledUp: after.level > beforeLevel,
      bestStars,
      band: attempt.report?.band ?? (level.skill === "listening" || level.skill === "reading" ? bandFromPercent(attempt.percent) : undefined),
      questBonus: Math.max(0, coins - save.coins - reward.coins),
    },
  };
}

export function buyItem(save: SaveData, item: ShopItem): { save: SaveData; message: string } | { error: string } {
  if (item.slot === "freeze") {
    if (save.streakFreezes >= 2) return { error: "You already hold two freezes." };
    if (save.coins < item.cost) return { error: "Not enough coins yet." };
    const next = { ...save, coins: save.coins - item.cost, streakFreezes: save.streakFreezes + 1 };
    return { save: next, message: "Freeze packed. It will cover one missed day." };
  }
  if (item.cost > 0 && save.owned.includes(item.id)) {
    return equipOwned(save, item);
  }
  if (save.coins < item.cost) return { error: "Not enough coins yet." };
  const owned = save.owned.includes(item.id) ? save.owned : [...save.owned, item.id];
  let next: SaveData = { ...save, coins: save.coins - item.cost, owned };
  next = equipOwned(next, item).save;
  const badges = awardBadges(next);
  next = { ...next, badges: [...next.badges, ...badges] };
  return { save: next, message: item.cost === 0 ? `${item.name} equipped.` : `${item.name} is yours.` };
}

function equipOwned(save: SaveData, item: ShopItem): { save: SaveData; message: string } {
  if (item.slot === "theme" && item.theme) {
    return { save: { ...save, theme: item.theme }, message: `${item.name} equipped.` };
  }
  if (item.slot === "hat" || item.slot === "glasses" || item.slot === "scarf" || item.slot === "pen") {
    const current = save.equipped[item.slot];
    return {
      save: { ...save, equipped: { ...save.equipped, [item.slot]: current === item.id ? null : item.id } },
      message: current === item.id ? `${item.name} packed away.` : `${item.name} equipped.`,
    };
  }
  return { save, message: "Done." };
}

export function recordDuel(save: SaveData, won: boolean, today = todayISO()): SaveData {
  const reward = won ? 24 : 6;
  const daily = save.daily.date === today ? save.daily : emptyDaily(today);
  let next: SaveData = {
    ...save,
    coins: save.coins + reward,
    daily,
    stats: {
      ...save.stats,
      duelsPlayed: save.stats.duelsPlayed + 1,
      duelsWon: save.stats.duelsWon + (won ? 1 : 0),
      coinsEarned: save.stats.coinsEarned + reward,
    },
  };
  const badges = awardBadges(next);
  next = { ...next, badges: [...next.badges, ...badges] };
  return next;
}

export function markBangla(save: SaveData): SaveData {
  if (save.stats.banglaOn) return save;
  const next = { ...save, stats: { ...save.stats, banglaOn: true } };
  const badges = awardBadges(next);
  return { ...next, badges: [...next.badges, ...badges] };
}

export function badgeName(id: string): string {
  return BADGES.find((badge) => badge.id === id)?.name ?? id;
}
