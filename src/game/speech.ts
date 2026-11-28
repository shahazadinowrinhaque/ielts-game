import type { Line } from "./types.ts";

interface RecogResult {
  isFinal: boolean;
  0: { transcript: string };
}

interface RecogEvent {
  resultIndex: number;
  results: ArrayLike<RecogResult>;
}

interface RecogError {
  error: string;
}

interface Recog {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecogEvent) => void) | null;
  onerror: ((event: RecogError) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecogCtor = new () => Recog;

function ctor(): RecogCtor | null {
  const host = window as unknown as { SpeechRecognition?: RecogCtor; webkitSpeechRecognition?: RecogCtor };
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
}

export function recognitionSupported(): boolean {
  return typeof window !== "undefined" && ctor() !== null;
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export async function englishVoiceAvailable(): Promise<boolean> {
  if (!ttsSupported()) return false;
  const voices = await loadVoices();
  return voices.some((voice) => /^en/i.test(voice.lang));
}

export interface ListenHandle {
  stop: () => void;
}

export function startListening(
  onUpdate: (transcript: string) => void,
  onError: (message: string) => void,
): ListenHandle | null {
  const RecogCtor = ctor();
  if (!RecogCtor) return null;
  let stopped = false;
  let finalText = "";
  const rec = new RecogCtor();
  rec.lang = "en-GB";
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const row = event.results[i];
      if (!row) continue;
      const piece = row[0]?.transcript ?? "";
      if (row.isFinal) finalText = `${finalText} ${piece}`.trim();
      else interim += piece;
    }
    onUpdate(`${finalText} ${interim}`.trim());
  };
  rec.onerror = (event) => {
    if (event.error === "no-speech" || event.error === "aborted") return;
    onError(event.error === "not-allowed" ? "Microphone permission is blocked. Type the answer instead." : "The microphone hiccuped. You can keep typing.");
  };
  rec.onend = () => {
    if (stopped) return;
    window.setTimeout(() => {
      if (stopped) return;
      try {
        rec.start();
      } catch {
        /* Chrome throws if start overlaps an old session. */
      }
    }, 180);
  };
  try {
    rec.start();
  } catch {
    return null;
  }
  return {
    stop: () => {
      stopped = true;
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    },
  };
}

function pickVoice(list: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return list.find((voice) => /en-GB/i.test(voice.lang) && /female|libby|sonia|google/i.test(voice.name))
    ?? list.find((voice) => /en-GB/i.test(voice.lang))
    ?? list.find((voice) => /^en/i.test(voice.lang));
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const current = synth.getVoices();
  if (current.length > 0) return Promise.resolve(current);
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(synth.getVoices()), 500);
    synth.addEventListener("voiceschanged", () => {
      window.clearTimeout(timer);
      resolve(synth.getVoices());
    }, { once: true });
  });
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

export async function speak(text: string, opts?: { pitch?: number; rate?: number }): Promise<void> {
  if (!ttsSupported() || !text.trim()) return;
  const voices = await loadVoices();
  await new Promise<void>((resolve) => {
    let settled = false;
    let timer = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = opts?.rate ?? 0.93;
    utterance.pitch = opts?.pitch ?? 1;
    const voice = pickVoice(voices);
    if (voice) utterance.voice = voice;
    utterance.onend = finish;
    utterance.onerror = finish;
    const budget = Math.min(22000, Math.max(1400, Math.round(text.length * 75)));
    timer = window.setTimeout(() => {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* already idle */
      }
      finish();
    }, budget);
    window.speechSynthesis.cancel();
    window.setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        finish();
      }
    }, 40);
  });
}

export function speakScript(lines: Line[], onLine?: (index: number) => void): { cancel: () => void; done: Promise<void> } {
  let cancelled = false;
  const done = (async () => {
    for (let index = 0; index < lines.length; index += 1) {
      if (cancelled) return;
      onLine?.(index);
      const line = lines[index];
      if (!line) return;
      await speak(line.text, { pitch: index % 2 === 0 ? 0.94 : 1.14, rate: 0.94 });
      if (cancelled) return;
      await new Promise((resolve) => window.setTimeout(resolve, 160));
    }
  })();
  return {
    cancel: () => {
      cancelled = true;
      stopSpeaking();
    },
    done,
  };
}
