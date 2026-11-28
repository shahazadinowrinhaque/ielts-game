import { useEffect, useRef, useState } from "react";
import { PlayBar, Tip, Wave } from "@/components/Bits.tsx";
import { WashMap } from "@/components/WashMap.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { friendlyClaudeError, generateListening } from "@/game/claude.ts";
import { payloadFor } from "@/game/content.ts";
import { answersMatch } from "@/game/logic.ts";
import { play } from "@/game/audio.ts";
import { englishVoiceAvailable, speak, speakScript, stopSpeaking, ttsSupported } from "@/game/speech.ts";
import { useGame } from "@/game/store.tsx";
import { useRun } from "@/game/useRun.ts";
import type { LevelDef, Line, ListenSection, ListeningLevel, ResultView, ReviewItem } from "@/game/types.ts";

export function ListeningScreen({ level, onDone, onExit }: { level: LevelDef; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const bank = payloadFor(level.id) as ListeningLevel;
  const [sections, setSections] = useState<ListenSection[]>(bank.sections);
  const [intro, setIntro] = useState(true);
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const review = useRef<ReviewItem[]>([]);
  const correct = useRef(0);
  const total = useRef(0);
  const run = useRun();
  const section = sections[index];

  useEffect(() => () => stopSpeaking(), []);

  function absorb(rows: ReviewItem[]) {
    review.current.push(...rows);
    correct.current += rows.filter((row) => row.ok).length;
    total.current += rows.length;
  }

  function advance() {
    if (index + 1 >= sections.length) {
      const percent = Math.round((correct.current / Math.max(1, total.current)) * 100);
      onDone(game.finish({
        levelId: level.id,
        percent,
        maxCombo: run.maxCombo,
        forgiving: run.forgiving,
        summary: `${correct.current} of ${total.current} caught.`,
        review: review.current,
        listeningHigh: percent >= 80,
      }));
      return;
    }
    setIndex((value) => value + 1);
  }

  async function dealFresh() {
    if (!game.apiKey) {
      setNotice("The built-in lecture is ready. Add a key under You for a new one.");
      return;
    }
    setBusy(true);
    try {
      const fresh = await generateListening(game.apiKey, game.save.settings.model);
      setSections([{ type: "mcq", title: fresh.title, script: fresh.lines, replays: 2, questions: fresh.questions }]);
      setNotice("A new dialogue is loaded for this sitting.");
    } catch (error) {
      setNotice(friendlyClaudeError(error));
    } finally {
      setBusy(false);
    }
  }

  if (intro || !section) {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <p className="kicker">{level.boss ? "Boss battle" : `Trail ${level.order}`}</p>
        <h1>{level.title}</h1>
        <p className="lede">{bank.intro}</p>
        {notice ? <p className="banner">{notice}</p> : null}
        <Button type="button" className="h-12 w-full text-base" disabled={busy} onClick={() => { play("whoosh"); setIntro(false); }}>{busy ? "Asking Claude…" : "Start listening"}</Button>
        {level.id === "lis-2" ? <Button type="button" variant="outline" className="h-11 w-full" onClick={() => void dealFresh()}>Fresh dialogue from Claude</Button> : null}
      </div>
    );
  }

  return (
    <div className="play">
      <PlayBar title={section.title} onExit={onExit} hearts={run.hearts} />
      {section.type === "form" ? <FormSection key={index} section={section} show={game.save.settings.bangla} hit={run.hit} onDone={(rows) => { absorb(rows); advance(); }} /> : null}
      {section.type === "mcq" ? <McqSection key={index} section={section} show={game.save.settings.bangla} hit={run.hit} onDone={(rows) => { absorb(rows); advance(); }} /> : null}
      {section.type === "map" ? <MapSection key={index} section={section} show={game.save.settings.bangla} hit={run.hit} onDone={(rows) => { absorb(rows); advance(); }} /> : null}
      {section.type === "speed" ? <SpeedSection key={index} section={section} hit={run.hit} onDone={(rows) => { absorb(rows); advance(); }} /> : null}
    </div>
  );
}

function Script({ script, note }: { script: Line[]; note: string }) {
  return (
    <div className="paper">
      <p className="kicker">{note}</p>
      {script.map((line, index) => <p key={index}><strong>{line.speaker}. </strong>{line.text}</p>)}
    </div>
  );
}

function AudioControls({ script, replays }: { script: Line[]; replays: number }) {
  const [left, setLeft] = useState(replays + 1);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState<boolean | null>(ttsSupported() ? null : false);
  const [showScript, setShowScript] = useState(false);
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);
  useEffect(() => {
    if (!ttsSupported()) return;
    let live = true;
    void englishVoiceAvailable().then((ok) => { if (live) setVoice(ok); });
    return () => { live = false; };
  }, []);

  if (voice === false) return <Script script={script} note="No English voice on this phone. Read it once, then answer." />;
  if (showScript) return <Script script={script} note="Script. Use this only if the speaker stayed silent." />;

  return (
    <div className="stack">
      <div className="audio-box">
        <Button type="button" className="h-12" disabled={playing || left <= 0 || voice === null} onClick={() => {
          setLeft((value) => value - 1);
          setPlaying(true);
          const run = speakScript(script);
          cancel.current = run.cancel;
          void run.done.then(() => setPlaying(false));
        }}>{voice === null ? "Checking the speaker" : playing ? "Playing" : left === replays + 1 ? "Play" : "Replay"}</Button>
        <Wave active={playing} />
        <span>{Math.max(0, left)} plays left</span>
      </div>
      <button type="button" className="texty" onClick={() => { cancel.current?.(); setPlaying(false); setShowScript(true); }}>I can't hear it</button>
    </div>
  );
}

function FormSection({ section, onDone, hit }: { section: Extract<ListenSection, { type: "form" }>; show: boolean; hit: (ok: boolean) => void; onDone: (rows: ReviewItem[]) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const rows = useRef<ReviewItem[]>([]);

  function check() {
    if (done) return;
    const next = section.fields.map((field) => {
      const yours = values[field.id] ?? "";
      const ok = answersMatch(yours, field.answer, field.accept);
      hit(ok);
      return { prompt: field.label, yours: yours || "—", correct: field.answer, ok };
    });
    rows.current = next;
    setDone(true);
  }

  return (
    <div className="stack">
      <AudioControls script={section.script} replays={section.replays} />
      {section.fields.map((field) => (
        <label key={field.id} className="field">
          <span>{field.label}</span>
          <Input value={values[field.id] ?? ""} disabled={done} onChange={(event) => setValues((current) => ({ ...current, [field.id]: event.target.value }))} className="h-11 text-base" />
        </label>
      ))}
      {done ? rows.current.map((row) => <p key={row.prompt} className={row.ok ? "review ok" : "review"}>{row.prompt}: {row.ok ? row.yours : `${row.yours} → ${row.correct}`}</p>) : null}
      <Button type="button" className="h-12" onClick={() => done ? onDone(rows.current) : check()}>{done ? "Continue" : "Check"}</Button>
    </div>
  );
}

function McqSection({ section, show, hit, onDone }: { section: Extract<ListenSection, { type: "mcq" }>; show: boolean; hit: (ok: boolean) => void; onDone: (rows: ReviewItem[]) => void }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const rows = useRef<ReviewItem[]>([]);
  const question = section.questions[step];
  if (!question) return null;

  return (
    <div className="stack">
      {step === 0 && picked === null ? <AudioControls script={section.script} replays={section.replays} /> : null}
      <p className="kicker">{step + 1} / {section.questions.length}</p>
      <h2>{question.prompt}</h2>
      <div className="options">
        {question.options.map((option, optionIndex) => {
          const state = picked === null ? "" : optionIndex === question.answer ? "good" : optionIndex === picked ? "bad" : "";
          return <button key={option} type="button" className={`option ${state}`} disabled={picked !== null} onClick={() => {
            const ok = optionIndex === question.answer;
            hit(ok);
            setPicked(optionIndex);
            rows.current.push({ prompt: question.prompt, yours: option, correct: question.options[question.answer] ?? "", ok, explain: question.explain, explainBn: question.explainBn });
          }}>{option}</button>;
        })}
      </div>
      {picked !== null ? <Tip en={question.explain} bn={question.explainBn} show={show} /> : null}
      {picked !== null ? <Button type="button" className="h-12" onClick={() => {
        if (step + 1 >= section.questions.length) onDone(rows.current);
        else { setStep((value) => value + 1); setPicked(null); }
      }}>Next</Button> : null}
    </div>
  );
}

function MapSection({ section, show, hit, onDone }: { section: Extract<ListenSection, { type: "map" }>; show: boolean; hit: (ok: boolean) => void; onDone: (rows: ReviewItem[]) => void }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const rows = useRef<ReviewItem[]>([]);
  const question = section.questions[step];
  if (!question) return null;
  const place = section.places.find((item) => item.id === question.answer);

  return (
    <div className="stack">
      {step === 0 && !picked ? <AudioControls script={section.script} replays={section.replays} /> : null}
      <WashMap places={section.places} selected={picked ?? undefined} onPick={(id) => {
        if (picked) return;
        const ok = id === question.answer;
        hit(ok);
        setPicked(id);
        rows.current.push({ prompt: question.prompt, yours: id, correct: question.answer, ok, explain: question.explain, explainBn: question.explainBn });
      }} />
      <h2>{question.prompt}</h2>
      <p className="fine">{section.places.map((item) => `${item.id} ${item.label}`).join(" · ")}</p>
      {picked ? <Tip en={question.explain} bn={question.explainBn} show={show} /> : null}
      {picked ? <p className="fine">Answer {question.answer}{place ? ` · ${place.label}` : ""}</p> : null}
      {picked ? <Button type="button" className="h-12" onClick={() => {
        if (step + 1 >= section.questions.length) onDone(rows.current);
        else { setStep((value) => value + 1); setPicked(null); }
      }}>Next</Button> : null}
    </div>
  );
}

function SpeedSection({ section, hit, onDone }: { section: Extract<ListenSection, { type: "speed" }>; hit: (ok: boolean) => void; onDone: (rows: ReviewItem[]) => void }) {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState("");
  const [left, setLeft] = useState(8);
  const [locked, setLocked] = useState(false);
  const [ok, setOk] = useState(false);
  const rows = useRef<ReviewItem[]>([]);
  const item = section.items[step];

  useEffect(() => {
    if (!item || locked) return;
    if (ttsSupported()) void speak(item.spoken, { rate: 0.9 });
    return () => stopSpeaking();
  }, [item, locked, step]);

  useEffect(() => {
    if (!item || locked || left <= 0) return;
    const id = window.setTimeout(() => setLeft((current) => current - 1), 1000);
    return () => window.clearTimeout(id);
  }, [item, locked, left]);

  useEffect(() => {
    if (left === 0 && item && !locked) grade(value);
    // grade is stable enough for the timeout edge
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  if (!item) return null;

  function grade(answer: string) {
    if (locked) return;
    const good = answersMatch(answer, item.answer, item.accept);
    setOk(good);
    setLocked(true);
    hit(good);
    rows.current.push({ prompt: item.spoken, yours: answer || "—", correct: item.answer, ok: good });
  }

  return (
    <div className="stack">
      <p className="kicker">{item.kind} · {step + 1}/{section.items.length}</p>
      <h2>{ttsSupported() ? "Listen" : item.spoken}</h2>
      <p className="fine">{left}s · {ttsSupported() ? "typed from what you hear" : "speaker unavailable, so the item is on screen"}</p>
      <Input value={value} disabled={locked} autoCapitalize="off" className="h-12 text-base" onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") grade(value); }} />
      {locked ? <p className={ok ? "banner good" : "banner bad"}>{ok ? "Caught." : `It was ${item.answer}.`}</p> : null}
      <Button type="button" className="h-12" onClick={() => {
        if (!locked) { grade(value); return; }
        if (step + 1 >= section.items.length) onDone(rows.current);
        else { setStep((current) => current + 1); setValue(""); setLeft(8); setLocked(false); }
      }}>{locked ? "Next" : "Lock it in"}</Button>
    </div>
  );
}
