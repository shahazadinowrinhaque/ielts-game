import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import { ComboPop, PlayBar, Ring, Tip, Wave } from "@/components/Bits.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { friendlyClaudeError, generateSpeaking, markSpeaking } from "@/game/claude.ts";
import { payloadFor } from "@/game/content.ts";
import { percentFromBand, scoreSpeech, upgradePasses, wordCount } from "@/game/logic.ts";
import { play } from "@/game/audio.ts";
import { recognitionSupported, speak, startListening, stopSpeaking, ttsSupported, type ListenHandle } from "@/game/speech.ts";
import { useGame } from "@/game/store.tsx";
import { useRun } from "@/game/useRun.ts";
import type { LevelDef, ResultView, ReviewItem, SpeakBomb, SpeakCue, SpeakDontStop, SpeakStage, SpeakUpgrade, SpeakingLevel } from "@/game/types.ts";

export function SpeakingScreen({ level, onDone, onExit }: { level: LevelDef; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const bank = payloadFor(level.id) as SpeakingLevel;
  const [stages, setStages] = useState<SpeakStage[]>(bank.stages);
  const [intro, setIntro] = useState(true);
  const [index, setIndex] = useState(0);
  const [marking, setMarking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const spoken = useRef<string[]>([]);
  const micSeconds = useRef(0);
  const upgradeReview = useRef<ReviewItem[]>([]);
  const upgradeHits = useRef(0);
  const bombHits = useRef(0);
  const dontStopScore = useRef<number | null>(null);
  const run = useRun();
  const stage = stages[index];

  useEffect(() => () => stopSpeaking(), []);

  async function dealFresh() {
    if (!game.apiKey) {
      setNotice("Offline questions are ready. Add a key under You to deal a fresh set.");
      return;
    }
    setMarking(true);
    try {
      const fresh = await generateSpeaking(game.apiKey, game.save.settings.model);
      setStages(fresh);
      setNotice("Fresh Part 1 questions for this sitting.");
    } catch (error) {
      setNotice(friendlyClaudeError(error));
    } finally {
      setMarking(false);
    }
  }

  function advance() {
    if (index + 1 >= stages.length) {
      void finish();
      return;
    }
    setIndex((value) => value + 1);
  }

  async function finish() {
    setMarking(true);
    const transcript = spoken.current.map((item) => item.trim()).filter(Boolean).join("\n\n");
    const targets = stages.flatMap((item) => item.type === "bomb" ? item.words : []);
    const model = stages.flatMap((item) => "model" in item ? [item.model] : []).join(" ");
    let report = scoreSpeech(transcript || "(no speech captured)", targets, model);
    if (game.apiKey && wordCount(transcript) >= 8) {
      try {
        report = await markSpeaking(game.apiKey, game.save.settings.model, stages.map(stageLabel).join("\n"), transcript);
      } catch (error) {
        report = { ...report, notice: friendlyClaudeError(error) };
      }
    } else if (!game.apiKey) {
      report = { ...report, notice: "Add an API key under You for a full examiner report." };
    }
    const percent = ridgePercent(stages, bombHits.current, upgradeHits.current, dontStopScore.current) ?? percentFromBand(report.band);
    onDone(game.finish({
      levelId: level.id,
      percent,
      maxCombo: run.maxCombo,
      forgiving: run.forgiving,
      summary: micSeconds.current > 0
        ? `${wordCount(transcript)} words, mic on for ${micSeconds.current}s.`
        : `${wordCount(transcript)} words, typed.`,
      review: upgradeReview.current,
      report,
      speakSeconds: micSeconds.current,
      dontStop: (dontStopScore.current ?? 0) >= 70,
    }));
  }

  if (marking) {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <div className="marking">
          <Wave active />
          <h2>Ms Rahman is marking</h2>
          <p>Fluency, vocabulary, grammar. Pronunciation stays off the page, because a transcript has no voice.</p>
        </div>
      </div>
    );
  }

  if (intro || !stage) {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <p className="kicker">{level.boss ? "Boss battle" : `Trail ${level.order}`} · {level.minutes} min</p>
        <h1>{level.title}</h1>
        <p className="lede">{bank.intro}</p>
        {notice ? <p className="banner">{notice}</p> : null}
        <Button type="button" className="h-12 w-full text-base" onClick={() => { play("whoosh"); setIntro(false); }}>Start talking</Button>
        {level.id === "spk-1" ? <Button type="button" variant="outline" className="h-11 w-full" onClick={() => void dealFresh()}>Fresh questions from Claude</Button> : null}
      </div>
    );
  }

  return (
    <div className="play">
      <PlayBar title={level.title} onExit={onExit} hearts={run.hearts} aside={<ComboPop text={run.pop} />} />
      <p className="kicker">Part {index + 1} of {stages.length}</p>
      {stage.type === "part1" || stage.type === "part3" ? (
        <TalkBox
          key={index}
          prompt={stage.prompt}
          tip={stage.tip}
          tipBn={stage.tipBn}
          seconds={stage.seconds}
          bangla={game.save.settings.bangla}
          onDone={(text, seconds) => {
            spoken.current.push(text);
            micSeconds.current += seconds;
            advance();
          }}
        />
      ) : null}
      {stage.type === "part2" ? (
        <CueBox
          key={index}
          stage={stage}
          bangla={game.save.settings.bangla}
          onDone={(text, seconds) => {
            spoken.current.push(text);
            micSeconds.current += seconds;
            advance();
          }}
        />
      ) : null}
      {stage.type === "bomb" ? (
        <BombBox
          key={index}
          stage={stage}
          bangla={game.save.settings.bangla}
          onDone={(text, hits, seconds) => {
            spoken.current.push(text);
            micSeconds.current += seconds;
            bombHits.current = hits;
            advance();
          }}
        />
      ) : null}
      {stage.type === "upgrade" ? (
        <UpgradeBox
          key={index}
          stage={stage}
          bangla={game.save.settings.bangla}
          hit={run.hit}
          onDone={(hits, review) => {
            upgradeHits.current = hits;
            upgradeReview.current = review;
            advance();
          }}
        />
      ) : null}
      {stage.type === "dontstop" ? (
        <DontStopBox
          key={index}
          stage={stage}
          bangla={game.save.settings.bangla}
          onPause={() => run.hit(false)}
          onDone={(text, score, seconds) => {
            spoken.current.push(text);
            micSeconds.current += seconds;
            dontStopScore.current = score;
            advance();
          }}
        />
      ) : null}
    </div>
  );
}

function stageLabel(stage: SpeakStage): string {
  if (stage.type === "part2") return `Cue card: ${stage.topic}`;
  if (stage.type === "bomb") return `Use these words: ${stage.words.join(", ")}. ${stage.prompt}`;
  if (stage.type === "upgrade") return "Rewrite weak sentences.";
  if (stage.type === "dontstop") return stage.prompt;
  return stage.prompt;
}

function ridgePercent(stages: SpeakStage[], bomb: number, upgrades: number, dont: number | null): number | null {
  if (!stages.some((stage) => stage.type === "bomb" || stage.type === "upgrade" || stage.type === "dontstop")) return null;
  const parts: number[] = [];
  const bombStage = stages.find((stage): stage is SpeakBomb => stage.type === "bomb");
  if (bombStage) parts.push(Math.round((bomb / bombStage.words.length) * 100));
  const upgrade = stages.find((stage): stage is SpeakUpgrade => stage.type === "upgrade");
  if (upgrade) parts.push(Math.round((upgrades / upgrade.items.length) * 100));
  if (dont !== null) parts.push(dont);
  if (parts.length === 0) return null;
  return Math.round(parts.reduce((sum, value) => sum + value, 0) / parts.length);
}

function TalkBox({ prompt, tip, tipBn, seconds, bangla, onDone }: { prompt: string; tip: string; tipBn: string; seconds: number; bangla: boolean; onDone: (text: string, micSeconds: number) => void }) {
  const [text, setText] = useState("");
  const [left, setLeft] = useState(seconds);
  const mic = useMic(setText);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  return (
    <div className="stack">
      <article className="examiner"><p className="kicker">Examiner</p><h2>{prompt}</h2></article>
      <Tip en={tip} bn={tipBn} show={bangla} />
      <div className="row-between">
        <Button type="button" variant="outline" disabled={!ttsSupported()} onClick={() => void speak(prompt)}>{ttsSupported() ? "Hear it" : "No speaker"}</Button>
        <Ring seconds={left} max={seconds} />
      </div>
      <MicButton on={mic.listening} supported={mic.supported} onClick={() => mic.toggle()} />
      {mic.error ? <p className="banner">{mic.error}</p> : null}
      <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-28 text-base" placeholder="Your words appear here. Fix anything the mic misheard." />
      <Button type="button" className="h-12 text-base" disabled={wordCount(text) < 8} onClick={() => onDone(text, mic.seconds)}>
        {wordCount(text) < 8 ? "Say a little more" : "That's my answer"}
      </Button>
    </div>
  );
}

function CueBox({ stage, bangla, onDone }: { stage: SpeakCue; bangla: boolean; onDone: (text: string, seconds: number) => void }) {
  const [phase, setPhase] = useState<"prep" | "talk">("prep");
  const [left, setLeft] = useState(stage.prep);
  const [text, setText] = useState("");
  const mic = useMic(setText);

  useEffect(() => {
    if (left <= 0) {
      if (phase === "prep") {
        setPhase("talk");
        setLeft(stage.talk);
      }
      return;
    }
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left, phase, stage.talk]);

  return (
    <div className="stack">
      <article className="cue">
        <p className="kicker">Cue card</p>
        <h2>{stage.topic}</h2>
        <ul>{stage.points.map((point) => <li key={point}>{point}</li>)}</ul>
      </article>
      <Tip en={stage.tip} bn={stage.tipBn} show={bangla} />
      <div className="row-between">
        <strong>{phase === "prep" ? "Prep" : "Talk"}</strong>
        <Ring seconds={left} max={phase === "prep" ? stage.prep : stage.talk} />
      </div>
      {phase === "prep" ? (
        <Button type="button" className="h-12" onClick={() => { setPhase("talk"); setLeft(stage.talk); }}>I'm ready</Button>
      ) : (
        <>
          <MicButton on={mic.listening} supported={mic.supported} onClick={() => mic.toggle()} />
          <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-28 text-base" placeholder="Talk, then tidy any words the mic missed." />
          <Button type="button" className="h-12" disabled={wordCount(text) < 12} onClick={() => onDone(text, mic.seconds)}>Hand the card back</Button>
        </>
      )}
    </div>
  );
}

function BombBox({ stage, bangla, onDone }: { stage: SpeakBomb; bangla: boolean; onDone: (text: string, hits: number, seconds: number) => void }) {
  const [text, setText] = useState("");
  const [left, setLeft] = useState(stage.seconds);
  const [running, setRunning] = useState(false);
  const mic = useMic(setText);
  const hits = stage.words.filter((word) => text.toLowerCase().includes(word.toLowerCase()));

  useEffect(() => {
    if (!running || left <= 0) return;
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, left]);

  return (
    <div className="stack">
      <h2>{stage.prompt}</h2>
      <Tip en={stage.tip} bn={stage.tipBn} show={bangla} />
      <div className="bombs">
        {stage.words.map((word) => <span key={word} className={hits.includes(word) ? "bomb lit" : "bomb"}>{word}</span>)}
      </div>
      <div className="row-between"><Ring seconds={left} max={stage.seconds} /><Wave active={mic.listening} /></div>
      <MicButton on={mic.listening} supported={mic.supported} onClick={() => { setRunning(true); mic.toggle(); }} />
      <Textarea value={text} onChange={(event) => { setRunning(true); setText(event.target.value); }} className="min-h-24 text-base" />
      <Button type="button" className="h-12" disabled={wordCount(text) < 8} onClick={() => onDone(text, hits.length, mic.seconds || Math.min(stage.seconds, left === stage.seconds ? 0 : stage.seconds - left))}>Defuse</Button>
    </div>
  );
}

function UpgradeBox({ stage, bangla, hit, onDone }: { stage: SpeakUpgrade; bangla: boolean; hit: (ok: boolean) => void; onDone: (hits: number, review: ReviewItem[]) => void }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [locked, setLocked] = useState(false);
  const [ok, setOk] = useState(false);
  const review = useRef<ReviewItem[]>([]);
  const hits = useRef(0);
  const item = stage.items[index];
  if (!item) return null;

  function check() {
    if (locked) return;
    const passed = upgradePasses(item.band5, text);
    setOk(passed);
    setLocked(true);
    if (passed) hits.current += 1;
    hit(passed);
    review.current.push({
      prompt: item.band5,
      yours: text,
      correct: passed ? "Upgraded" : "Needs a longer, cleaner sentence with because, which, although, or similar.",
      ok: passed,
      explain: item.hint,
      explainBn: item.hintBn,
    });
  }

  return (
    <div className="stack">
      <p className="kicker">Upgrade it · {index + 1}/{stage.items.length}</p>
      <article className="paper"><p className="kicker">Band 5</p><p>{item.band5}</p></article>
      <Tip en={item.hint} bn={item.hintBn} show={bangla} />
      <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-24 text-base" placeholder="Write the Band 7 version." disabled={locked} />
      {locked ? <p className={ok ? "banner good" : "banner bad"}>{ok ? "That holds." : "Add a reason-word and a few more words, without the old mistakes."}</p> : null}
      {locked ? (
        <Button type="button" className="h-12" onClick={() => {
          if (index + 1 >= stage.items.length) onDone(hits.current, review.current);
          else {
            setIndex((value) => value + 1);
            setText("");
            setLocked(false);
          }
        }}>Next</Button>
      ) : <Button type="button" className="h-12" onClick={check}>Check</Button>}
    </div>
  );
}

function DontStopBox({ stage, bangla, onPause, onDone }: { stage: SpeakDontStop; bangla: boolean; onPause: () => void; onDone: (text: string, score: number, seconds: number) => void }) {
  const [text, setText] = useState("");
  const [left, setLeft] = useState(stage.seconds);
  const [running, setRunning] = useState(false);
  const pauses = useRef(0);
  const silent = useRef(false);
  const last = useRef(Date.now());
  const sent = useRef(false);
  const textRef = useRef("");
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const mic = useMic((value) => {
    last.current = Date.now();
    silent.current = false;
    textRef.current = value;
    setText(value);
  });
  const supported = recognitionSupported();

  useEffect(() => {
    if (!running || left <= 0) return;
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, left]);

  useEffect(() => {
    if (!running || !supported) return;
    const id = window.setInterval(() => {
      const gap = Date.now() - last.current;
      if (gap > 3200 && !silent.current) {
        silent.current = true;
        pauses.current += 1;
        onPause();
      }
    }, 400);
    return () => window.clearInterval(id);
  }, [running, supported, onPause]);

  useEffect(() => {
    if (!(running && left === 0) || sent.current) return;
    sent.current = true;
    const latest = textRef.current;
    const score = supported ? Math.max(35, 100 - pauses.current * 18) : Math.min(100, Math.round((wordCount(latest) / 70) * 100));
    onDoneRef.current(latest, score, stage.seconds);
  }, [left, running, supported, stage.seconds]);

  return (
    <div className="stack">
      <h2>{stage.prompt}</h2>
      <Tip en={supported ? stage.tip : "This phone has no speech recognition. Type for the full minute. Aim for 70 words."} bn={stage.tipBn} show={bangla} />
      <Ring seconds={left} max={stage.seconds} />
      {!running ? <Button type="button" className="h-12" onClick={() => { last.current = Date.now(); setRunning(true); if (supported) mic.toggle(); }}>Start the minute</Button> : <Wave active />}
      <Textarea value={text} onChange={(event) => { last.current = Date.now(); silent.current = false; textRef.current = event.target.value; setText(event.target.value); }} className="min-h-28 text-base" />
      <p className="fine">{wordCount(text)} words{supported ? ` · long pauses ${pauses.current}` : ""}</p>
    </div>
  );
}

function MicButton({ on, supported, onClick }: { on: boolean; supported: boolean; onClick: () => void }) {
  return (
    <button type="button" className={on ? "mic on" : "mic"} onClick={onClick} aria-pressed={on}>
      <Mic />
      <span>{supported ? (on ? "Listening" : "Tap to talk") : "Mic unavailable"}</span>
      <Wave active={on} />
    </button>
  );
}

function useMic(onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const handle = useRef<ListenHandle | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  useEffect(() => {
    if (!listening) return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [listening]);

  useEffect(() => () => handle.current?.stop(), []);

  function toggle() {
    if (handle.current) {
      handle.current.stop();
      handle.current = null;
      setListening(false);
      return;
    }
    const next = startListening((text) => onTextRef.current(text), setError);
    if (!next) {
      setError("This browser has no speech recognition. Type instead.");
      return;
    }
    handle.current = next;
    setListening(true);
    setError(null);
  }

  return { listening, error, seconds, toggle, supported: recognitionSupported() };
}
