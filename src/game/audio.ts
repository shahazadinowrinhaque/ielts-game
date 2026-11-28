export type SoundName = "tap" | "ok" | "bad" | "coin" | "fanfare" | "combo" | "tick" | "whoosh";

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(value: boolean) {
  enabled = value;
}

export function unlockAudio() {
  const Ctx = window.AudioContext;
  if (!ctx) ctx = new Ctx();
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gain: number,
  slideTo?: number,
) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), ctx.currentTime + start + duration);
  amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.02);
}

export function play(name: SoundName) {
  if (!enabled) return;
  unlockAudio();
  if (!ctx) return;
  if (name === "tap") tone(520, 0, 0.07, "triangle", 0.05);
  if (name === "ok") {
    tone(523, 0, 0.09, "sine", 0.06);
    tone(659, 0.08, 0.12, "sine", 0.06);
  }
  if (name === "combo") {
    tone(523, 0, 0.08, "triangle", 0.06);
    tone(659, 0.07, 0.08, "triangle", 0.06);
    tone(784, 0.14, 0.14, "triangle", 0.07);
  }
  if (name === "bad") tone(196, 0, 0.16, "sawtooth", 0.03, 90);
  if (name === "coin") {
    tone(880, 0, 0.08, "square", 0.04);
    tone(1175, 0.07, 0.12, "square", 0.04);
  }
  if (name === "whoosh") tone(300, 0, 0.18, "sine", 0.04, 720);
  if (name === "tick") tone(740, 0, 0.04, "square", 0.02);
  if (name === "fanfare") {
    tone(523, 0, 0.12, "triangle", 0.06);
    tone(659, 0.12, 0.12, "triangle", 0.06);
    tone(784, 0.24, 0.12, "triangle", 0.07);
    tone(1046, 0.36, 0.22, "triangle", 0.07);
  }
}

export function buzz(pattern: number | number[] = 12) {
  if (!enabled || !navigator.vibrate) return;
  navigator.vibrate(pattern);
}
