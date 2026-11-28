import { roundBand } from "./logic.ts";
import type { ExaminerReport, Line, Mcq, Mistake, SpeakPrompt } from "./types.ts";

const ENDPOINT = "https://api.anthropic.com/v1/messages";

const SYSTEM = `You are an IELTS Academic coach for Sohag, a Bangladeshi urban planner who works on WASH (water, sanitation, hygiene) at an NGO in Dhaka. His test is Academic, target Band 7.
Be specific, kind, and short. Quote his words when you correct them.
Bengali must be simple spoken Bangla in Bengali script, two sentences at most.
Never claim you can hear pronunciation.
Do not invent a higher band than the answer deserves.`;

const SPEAK_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    band: { type: "number" },
    fluency: { type: "number" },
    lexical: { type: "number" },
    grammar: { type: "number" },
    strength: { type: "string" },
    fix: { type: "string" },
    upgrade: { type: "string" },
    bangla: { type: "string" },
    mistakes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          excerpt: { type: "string" },
          issue: { type: "string" },
          better: { type: "string" },
        },
        required: ["excerpt", "issue", "better"],
      },
    },
  },
  required: ["band", "fluency", "lexical", "grammar", "strength", "fix", "upgrade", "bangla", "mistakes"],
};

const WRITE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    band: { type: "number" },
    task: { type: "number" },
    coherence: { type: "number" },
    lexical: { type: "number" },
    grammar: { type: "number" },
    strength: { type: "string" },
    fix: { type: "string" },
    upgrade: { type: "string" },
    bangla: { type: "string" },
    mistakes: SPEAK_SCHEMA.properties.mistakes,
  },
  required: ["band", "task", "coherence", "lexical", "grammar", "strength", "fix", "upgrade", "bangla", "mistakes"],
};

const LISTEN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    lines: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: { speaker: { type: "string" }, text: { type: "string" } },
        required: ["speaker", "text"],
      },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          prompt: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          answer: { type: "integer" },
          explain: { type: "string" },
          explainBn: { type: "string" },
        },
        required: ["prompt", "options", "answer", "explain", "explainBn"],
      },
    },
  },
  required: ["title", "lines", "questions"],
};

export class ClaudeError extends Error {
  kind: "auth" | "quota" | "network" | "bad-json" | "api";
  constructor(message: string, kind: ClaudeError["kind"]) {
    super(message);
    this.kind = kind;
  }
}

export function friendlyClaudeError(error: unknown): string {
  if (error instanceof ClaudeError) {
    if (error.kind === "auth") return "That API key was rejected. Check it in Settings.";
    if (error.kind === "quota") return "Claude is rate-limiting this key. The offline coach took the round.";
    if (error.kind === "network") return "Claude could not be reached. You are still on the trail.";
    if (error.kind === "bad-json") return "Claude answered, but not in the shape the game can read. Offline coach stepped in.";
    return "Claude could not mark this one. Offline coach stepped in.";
  }
  return "Claude could not mark this one. Offline coach stepped in.";
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function mistakesOf(value: unknown): Mistake[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 5).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const excerpt = asString(row.excerpt) ?? "";
    const issue = asString(row.issue);
    const better = asString(row.better);
    if (!issue || !better) return [];
    return [{ excerpt, issue, better }];
  });
}

export function parseSpeakingReport(raw: unknown): ExaminerReport | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const band = asNumber(row.band);
  const strength = asString(row.strength);
  const fix = asString(row.fix);
  const upgrade = asString(row.upgrade);
  const bangla = asString(row.bangla);
  if (band === null || !strength || !fix || !upgrade || !bangla) return null;
  return {
    source: "claude",
    band: roundBand(band),
    criteria: [
      { name: "Fluency & coherence", band: roundBand(asNumber(row.fluency) ?? band) },
      { name: "Lexical resource", band: roundBand(asNumber(row.lexical) ?? band) },
      { name: "Grammar", band: roundBand(asNumber(row.grammar) ?? band) },
    ],
    strength,
    fix,
    upgrade,
    bangla,
    mistakes: mistakesOf(row.mistakes),
    pronunciationNote: "Pronunciation cannot be judged from a transcript. A human examiner listens for stress, chunks, and individual sounds.",
  };
}

export function parseWritingReport(raw: unknown): ExaminerReport | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const band = asNumber(row.band);
  const strength = asString(row.strength);
  const fix = asString(row.fix);
  const upgrade = asString(row.upgrade);
  const bangla = asString(row.bangla);
  if (band === null || !strength || !fix || !upgrade || !bangla) return null;
  const taskName = "Task response";
  return {
    source: "claude",
    band: roundBand(band),
    criteria: [
      { name: taskName, band: roundBand(asNumber(row.task) ?? band) },
      { name: "Coherence & cohesion", band: roundBand(asNumber(row.coherence) ?? band) },
      { name: "Lexical resource", band: roundBand(asNumber(row.lexical) ?? band) },
      { name: "Grammar", band: roundBand(asNumber(row.grammar) ?? band) },
    ],
    strength,
    fix,
    upgrade,
    bangla,
    mistakes: mistakesOf(row.mistakes),
  };
}

export function parseGeneratedMcq(raw: unknown): { title: string; lines: Line[]; questions: Mcq[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const title = asString(row.title);
  if (!title || !Array.isArray(row.lines) || !Array.isArray(row.questions)) return null;
  const lines = row.lines.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const line = item as Record<string, unknown>;
    const speaker = asString(line.speaker);
    const text = asString(line.text);
    if (!speaker || !text) return [];
    return [{ speaker, text }];
  });
  const questions = row.questions.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const question = item as Record<string, unknown>;
    const prompt = asString(question.prompt);
    const explain = asString(question.explain);
    const explainBn = asString(question.explainBn);
    const answer = asNumber(question.answer);
    const options = Array.isArray(question.options) ? question.options.filter((option) => typeof option === "string") as string[] : [];
    if (!prompt || !explain || !explainBn || answer === null || options.length < 2 || answer < 0 || answer >= options.length) return [];
    return [{ prompt, options, answer, explain, explainBn }];
  });
  if (lines.length < 2 || questions.length < 2) return null;
  return { title, lines, questions };
}

export function parseGeneratedPrompts(raw: unknown): SpeakPrompt[] | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as { questions?: unknown };
  if (!Array.isArray(row.questions) || row.questions.length < 2) return null;
  const questions = row.questions.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const question = item as Record<string, unknown>;
    const prompt = asString(question.prompt);
    const tip = asString(question.tip);
    const tipBn = asString(question.tipBn);
    const model = asString(question.model);
    if (!prompt || !tip || !tipBn || !model) return [];
    return [{ type: "part1" as const, prompt, tip, tipBn, seconds: 35, model }];
  });
  return questions.length >= 2 ? questions : null;
}

export function parseGeneratedEssay(raw: unknown): { prompt: string } | null {
  if (!raw || typeof raw !== "object") return null;
  const prompt = asString((raw as { prompt?: unknown }).prompt);
  if (!prompt || prompt.length < 40) return null;
  return { prompt };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) throw new ClaudeError("No JSON object in the reply.", "bad-json");
  try {
    return JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    throw new ClaudeError("The reply was not valid JSON.", "bad-json");
  }
}

function textOf(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  const content = (data as { content?: { type?: string; text?: string }[] }).content;
  if (!Array.isArray(content)) return "";
  return content.filter((block) => block.type === "text" && typeof block.text === "string").map((block) => block.text ?? "").join("\n");
}

async function messages(apiKey: string, model: string, system: string, user: string, schema: object, maxTokens: number): Promise<unknown> {
  const payload = {
    model,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
    output_config: { effort: "low", format: { type: "json_schema", schema } },
  };
  const send = (version: string, body: object) => fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": version,
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify(body),
  });

  let response: Response;
  try {
    response = await send("2023-06-01", payload);
  } catch {
    throw new ClaudeError("Network error", "network");
  }
  if (response.status === 400) {
    const detail = await response.text();
    try {
      response = await send("2026-10-21", payload);
    } catch {
      throw new ClaudeError("Network error", "network");
    }
    if (response.status === 400) {
      const { output_config, ...rest } = payload;
      void output_config;
      try {
        response = await send("2023-06-01", {
          ...rest,
          messages: [{ role: "user", content: `${user}\n\nReply with one JSON object only.` }],
        });
      } catch {
        throw new ClaudeError("Network error", "network");
      }
      if (!response.ok) throw new ClaudeError(detail.slice(0, 180) || "Bad request", "api");
    }
  }
  if (response.status === 401 || response.status === 403) throw new ClaudeError("Unauthorized", "auth");
  if (response.status === 429) throw new ClaudeError("Rate limited", "quota");
  if (!response.ok) throw new ClaudeError(`HTTP ${response.status}`, "api");
  const data: unknown = await response.json();
  const text = textOf(data);
  if (!text.trim()) throw new ClaudeError("Empty reply", "bad-json");
  return extractJson(text);
}

export async function markSpeaking(apiKey: string, model: string, task: string, transcript: string): Promise<ExaminerReport> {
  const raw = await messages(
    apiKey,
    model,
    SYSTEM,
    `Mark this IELTS Speaking practice. Task:\n${task}\n\nTranscript:\n${transcript}\n\nScore fluency/coherence, lexical resource, and grammar only. Set band to the average, rounded to the nearest 0.5. upgrade is a Band 7+ version of his answer in his own situation (Dhaka, urban planning, WASH), not a generic essay. Mention that pronunciation is not included.`,
    SPEAK_SCHEMA,
    4000,
  );
  const report = parseSpeakingReport(raw);
  if (!report) throw new ClaudeError("Schema mismatch", "bad-json");
  return report;
}

export async function markWriting(apiKey: string, model: string, task: string, essay: string, taskNumber: 1 | 2): Promise<ExaminerReport> {
  const raw = await messages(
    apiKey,
    model,
    SYSTEM,
    `Mark this shortened IELTS Academic Writing Task ${taskNumber} practice. The real exam is longer; judge the text he actually wrote, and do not punish him for being under 250 words if he was given a shorter game target. Still name what a full answer would add.\n\nTask:\n${task}\n\nAnswer:\n${essay}\n\nupgrade must be one model paragraph at about Band 7, not a full script.`,
    WRITE_SCHEMA,
    4000,
  );
  const report = parseWritingReport(raw);
  if (!report) throw new ClaudeError("Schema mismatch", "bad-json");
  if (taskNumber === 1 && report.criteria[0]) {
    report.criteria[0] = { ...report.criteria[0], name: "Task achievement" };
  }
  return report;
}

export async function generateListening(apiKey: string, model: string) {
  const raw = await messages(
    apiKey,
    model,
    SYSTEM,
    "Write a new IELTS-style listening dialogue, 90 to 140 words, about urban water, sanitation, drainage, or planning in Bangladesh. Two speakers. Then 3 multiple-choice questions with exactly 3 options each. The correct answer index must be supported by a clear phrase in the dialogue. Vary which option is correct. explain is one English sentence. explainBn is one simple Bangla sentence.",
    LISTEN_SCHEMA,
    3000,
  );
  const parsed = parseGeneratedMcq(raw);
  if (!parsed) throw new ClaudeError("Schema mismatch", "bad-json");
  return parsed;
}

export async function generateSpeaking(apiKey: string, model: string) {
  const raw = await messages(
    apiKey,
    model,
    SYSTEM,
    "Write 3 new IELTS Speaking Part 1 questions suitable for someone who lives in Dhaka and works in urban WASH. For each, include tip (English, one sentence), tipBn (simple Bangla), and model (a Band 7 spoken answer of 3 or 4 sentences). Return JSON {\"questions\":[...]} with those fields.",
    {
      type: "object",
      additionalProperties: false,
      properties: {
        questions: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              prompt: { type: "string" },
              tip: { type: "string" },
              tipBn: { type: "string" },
              model: { type: "string" },
            },
            required: ["prompt", "tip", "tipBn", "model"],
          },
        },
      },
      required: ["questions"],
    },
    3000,
  );
  const parsed = parseGeneratedPrompts(raw);
  if (!parsed) throw new ClaudeError("Schema mismatch", "bad-json");
  return parsed;
}

export async function generateEssayPrompt(apiKey: string, model: string) {
  const raw = await messages(
    apiKey,
    model,
    SYSTEM,
    "Write one new IELTS Academic Writing Task 2 prompt about cities, environment, water, sanitation, housing, or transport in a developing-country context. It should ask him to discuss both views or give an opinion. Return JSON {\"prompt\": \"...\"}. No model answer.",
    {
      type: "object",
      additionalProperties: false,
      properties: { prompt: { type: "string" } },
      required: ["prompt"],
    },
    1200,
  );
  const parsed = parseGeneratedEssay(raw);
  if (!parsed) throw new ClaudeError("Schema mismatch", "bad-json");
  return parsed;
}

export async function generateReading(apiKey: string, model: string) {
  const raw = await messages(
    apiKey,
    model,
    SYSTEM,
    "Write a 160-word IELTS Academic reading passage about urban water or sanitation. Then 4 True/False/Not Given questions. options must be exactly [\"TRUE\",\"FALSE\",\"NOT GIVEN\"]. answer is 0, 1, or 2. At least one question must be NOT GIVEN. The passage is returned as lines: one speaker \"Passage\" whose text is the whole passage, plus a title. explain and explainBn as usual.",
    LISTEN_SCHEMA,
    3500,
  );
  const parsed = parseGeneratedMcq(raw);
  if (!parsed) throw new ClaudeError("Schema mismatch", "bad-json");
  const passage = parsed.lines.map((line) => line.text).join("\n\n");
  const questions = parsed.questions.filter((question) => question.options.length === 3);
  if (passage.length < 80 || questions.length < 3) throw new ClaudeError("Schema mismatch", "bad-json");
  return { title: parsed.title, passage, questions };
}
