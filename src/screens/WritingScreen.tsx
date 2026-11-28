import { useEffect, useRef, useState } from "react";
import { BarChart } from "@/components/Chart.tsx";
import { PlayBar, Ring, Tip } from "@/components/Bits.tsx";
import { QuestionPlay } from "@/components/QuestionPlay.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { friendlyClaudeError, generateEssayPrompt, markWriting } from "@/game/claude.ts";
import { payloadFor } from "@/game/content.ts";
import { paraphrasePasses, scoreWriting, wordCount } from "@/game/logic.ts";
import { play } from "@/game/audio.ts";
import { useGame } from "@/game/store.tsx";
import { useRun } from "@/game/useRun.ts";
import type { ChoiceLevel, EssayLevel, LevelDef, ParaLevel, ResultView, ReviewItem } from "@/game/types.ts";

export function WritingScreen({ level, onDone, onExit }: { level: LevelDef; onDone: (result: ResultView) => void; onExit: () => void }) {
  const payload = payloadFor(level.id);
  if (payload.kind === "writing-choice") return <ChoiceTrail level={level} payload={payload} onDone={onDone} onExit={onExit} />;
  if (payload.kind === "writing-para") return <ParaTrail level={level} payload={payload} onDone={onDone} onExit={onExit} />;
  if (payload.kind !== "writing-essay") return null;
  return <EssayTrail level={level} payload={payload} onDone={onDone} onExit={onExit} />;
}

function ChoiceTrail({ level, payload, onDone, onExit }: { level: LevelDef; payload: ChoiceLevel; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const [started, setStarted] = useState(false);
  if (!started) {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <h1>{level.title}</h1>
        <p className="lede">{payload.intro}</p>
        <Button type="button" className="h-12 w-full text-base" onClick={() => { play("whoosh"); setStarted(true); }}>Open the gate</Button>
      </div>
    );
  }
  return (
    <div className="play">
      <PlayBar title={level.title} onExit={onExit} />
      <QuestionPlay items={payload.items} showBangla={game.save.settings.bangla} onDone={(review, percent, maxCombo, forgiving) => {
        onDone(game.finish({
          levelId: level.id,
          percent,
          maxCombo,
          forgiving,
          summary: `${review.filter((row) => row.ok).length} of ${review.length} linkers.`,
          review,
          writingDone: true,
        }));
      }} />
    </div>
  );
}

function ParaTrail({ level, payload, onDone, onExit }: { level: LevelDef; payload: ParaLevel; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const [phase, setPhase] = useState<"intro" | "fix" | "para">("intro");
  const fixReview = useRef<ReviewItem[]>([]);
  const fixStats = useRef({ maxCombo: 0, forgiving: false, percent: 0 });

  if (phase === "intro") {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <h1>{level.title}</h1>
        <p className="lede">{payload.intro}</p>
        <Button type="button" className="h-12 w-full text-base" onClick={() => setPhase("fix")}>Fix the first sentence</Button>
      </div>
    );
  }
  if (phase === "fix") {
    return (
      <div className="play">
        <PlayBar title="Fix the sentence" onExit={onExit} />
        <QuestionPlay items={payload.fixes} showBangla={game.save.settings.bangla} onDone={(review, percent, maxCombo, forgiving) => {
          fixReview.current = review;
          fixStats.current = { maxCombo, forgiving, percent };
          setPhase("para");
        }} />
      </div>
    );
  }
  return <ParaphraseRace level={level} payload={payload} prior={fixReview.current} stats={fixStats.current} onDone={onDone} onExit={onExit} />;
}

function ParaphraseRace({ level, payload, prior, stats, onDone, onExit }: { level: LevelDef; payload: ParaLevel; prior: ReviewItem[]; stats: { maxCombo: number; forgiving: boolean; percent: number }; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const run = useRun();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [locked, setLocked] = useState(false);
  const [ok, setOk] = useState(false);
  const review = useRef<ReviewItem[]>([]);
  const item = payload.paraphrases[index];
  if (!item) return null;

  function finish(rows: ReviewItem[]) {
    const paraCorrect = rows.filter((row) => row.ok).length;
    const paraPercent = Math.round((paraCorrect / payload.paraphrases.length) * 100);
    const percent = Math.round((stats.percent + paraPercent) / 2);
    onDone(game.finish({
      levelId: level.id,
      percent,
      maxCombo: Math.max(stats.maxCombo, run.maxCombo),
      forgiving: stats.forgiving || run.forgiving,
      summary: "Sentences repaired, then said another way.",
      review: [...prior, ...rows],
      writingDone: true,
    }));
  }

  return (
    <div className="play">
      <PlayBar title="Paraphrase race" onExit={onExit} hearts={run.hearts} />
      <p className="kicker">{index + 1} / {payload.paraphrases.length}</p>
      <article className="paper"><p>{item.source}</p></article>
      <Tip en={item.explain} bn={item.explainBn} show={game.save.settings.bangla} />
      <Textarea value={text} disabled={locked} onChange={(event) => setText(event.target.value)} className="min-h-24 text-base" placeholder="Same meaning, different words." />
      {locked ? <p className={ok ? "banner good" : "banner bad"}>{ok ? "That's a real paraphrase." : "Keep the meaning, change the shape, and don't copy four words in a row."}</p> : null}
      <Button type="button" className="h-12" onClick={() => {
        if (!locked) {
          const passed = paraphrasePasses(item.source, text, item.groups, item.minWords);
          setOk(passed);
          setLocked(true);
          run.hit(passed);
          review.current.push({ prompt: item.source, yours: text || "—", correct: passed ? "Paraphrase accepted" : "Try a fuller rewrite", ok: passed, explain: item.explain, explainBn: item.explainBn });
          return;
        }
        if (index + 1 >= payload.paraphrases.length) finish(review.current);
        else { setIndex((value) => value + 1); setText(""); setLocked(false); }
      }}>{locked ? "Next" : "Check"}</Button>
    </div>
  );
}

function EssayTrail({ level, payload, onDone, onExit }: { level: LevelDef; payload: EssayLevel; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const [prompt, setPrompt] = useState(payload.prompt);
  const [intro, setIntro] = useState(true);
  const [text, setText] = useState("");
  const [left, setLeft] = useState(payload.minutes * 60);
  const [running, setRunning] = useState(false);
  const [marking, setMarking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const sent = useRef(false);
  const words = wordCount(text);

  useEffect(() => {
    if (!running || left <= 0) return;
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, left]);

  async function handIn(reason: "button" | "timer") {
    if (sent.current) return;
    if (reason === "button" && words < 15) return;
    sent.current = true;
    setMarking(true);
    const offline = scoreWriting(text, { task: payload.task, minWords: payload.minWords, targetWords: payload.targetWords, prompt, dataWords: payload.dataWords, model: payload.model });
    let report = offline;
    if (game.apiKey && words >= 15) {
      try {
        report = await markWriting(game.apiKey, game.save.settings.model, prompt, text, payload.task);
      } catch (error) {
        report = { ...offline, notice: friendlyClaudeError(error) };
      }
    } else if (!game.apiKey) {
      report = { ...offline, notice: "Add an API key under You for a full examiner report." };
    }
    const ratio = Math.min(1, words / payload.targetWords);
    const percent = Math.round(report.band >= 4 ? ((report.band - 4) / 4) * 70 + ratio * 30 : ratio * 40);
    onDone(game.finish({
      levelId: level.id,
      percent,
      maxCombo: 0,
      forgiving: false,
      summary: `${words} words in a Task ${payload.task} sprint.`,
      report,
      writingDone: true,
    }));
  }

  useEffect(() => {
    if (running && left === 0) void handIn("timer");
    // timer submission
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, running]);

  async function dealFresh() {
    if (!game.apiKey) {
      setNotice("This prompt is ready offline. A key under You deals a new one.");
      return;
    }
    try {
      const fresh = await generateEssayPrompt(game.apiKey, game.save.settings.model);
      setPrompt(fresh.prompt);
      setNotice("New Task 2 prompt. The model paragraph will come from Claude when you hand it in.");
    } catch (error) {
      setNotice(friendlyClaudeError(error));
    }
  }

  if (marking) {
    return <div className="play"><PlayBar title={level.title} onExit={onExit} /><div className="marking"><h2>Marking against the four criteria</h2><p>Task, coherence, vocabulary, grammar.</p></div></div>;
  }

  if (intro) {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <p className="kicker">{level.boss ? "Boss battle" : `Task ${payload.task}`} · {payload.minutes} min</p>
        <h1>{level.title}</h1>
        <p className="lede">{payload.intro}</p>
        {notice ? <p className="banner">{notice}</p> : null}
        <Button type="button" className="h-12 w-full text-base" onClick={() => { setRunning(true); setIntro(false); }}>Start the clock</Button>
        {level.id === "wri-4" ? <Button type="button" variant="outline" className="h-11 w-full" onClick={() => void dealFresh()}>Fresh prompt from Claude</Button> : null}
      </div>
    );
  }

  const minutes = Math.floor(left / 60);
  const seconds = left % 60;
  return (
    <div className="play">
      <PlayBar title={`Task ${payload.task}`} onExit={onExit} aside={<Ring seconds={left} max={payload.minutes * 60} />} />
      <p className="fine">{minutes}:{String(seconds).padStart(2, "0")} · {words} words · aim {payload.targetWords}</p>
      <article className="paper"><p>{prompt}</p></article>
      {payload.chart ? <BarChart chart={payload.chart} /> : null}
      <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-48 text-base" placeholder={payload.task === 1 ? "Overall, the highest area was…" : "I agree, but only if…"} />
      <Button type="button" className="h-12" disabled={words < 15} onClick={() => void handIn("button")}>{words < 15 ? "Write a bit more" : "Hand it in"}</Button>
    </div>
  );
}
