import { useEffect, useRef, useState } from "react";
import { PlayBar, Ring, Tip } from "@/components/Bits.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { friendlyClaudeError, generateReading } from "@/game/claude.ts";
import { payloadFor } from "@/game/content.ts";
import { answersMatch } from "@/game/logic.ts";
import { play } from "@/game/audio.ts";
import { useGame } from "@/game/store.tsx";
import { useRun } from "@/game/useRun.ts";
import type { LevelDef, Mcq, ReadingLevel, ResultView, ReviewItem } from "@/game/types.ts";

type Step =
  | { kind: "choice"; item: Mcq; timed: boolean }
  | { kind: "gap"; prompt: string; answer: string; accept?: string[]; explain: string; explainBn: string; timed: boolean };

export function ReadingScreen({ level, onDone, onExit }: { level: LevelDef; onDone: (result: ResultView) => void; onExit: () => void }) {
  const game = useGame();
  const bank = payloadFor(level.id) as ReadingLevel;
  const [passage, setPassage] = useState(bank);
  const [intro, setIntro] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const steps = stepsFor(passage);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [gap, setGap] = useState("");
  const [locked, setLocked] = useState(false);
  const [left, setLeft] = useState(passage.timedSeconds ?? 0);
  const [clock, setClock] = useState(Boolean(passage.timedSeconds));
  const review = useRef<ReviewItem[]>([]);
  const run = useRun();
  const step = steps[index];
  const timedOver = useRef(false);

  useEffect(() => {
    if (!clock || intro || left <= 0) return;
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [clock, intro, left]);

  useEffect(() => {
    if (intro || !clock || left !== 0 || timedOver.current) return;
    timedOver.current = true;
    const rows = [...review.current];
    for (let cursor = rows.length; cursor < steps.length; cursor += 1) {
      const pending = steps[cursor];
      if (!pending || !pending.timed) break;
      const correct = pending.kind === "gap" ? pending.answer : pending.item.options[pending.item.answer] ?? "";
      rows.push({ prompt: pending.kind === "gap" ? pending.prompt : pending.item.prompt, yours: "Time", correct, ok: false, explain: pending.kind === "gap" ? pending.explain : pending.item.explain, explainBn: pending.kind === "gap" ? pending.explainBn : pending.item.explainBn });
      run.hit(false);
    }
    review.current = rows;
    const nextUntimed = steps.findIndex((item, itemIndex) => itemIndex >= rows.length && !item.timed);
    if (nextUntimed === -1) finish(rows);
    else {
      setIndex(nextUntimed);
      setPicked(null);
      setLocked(false);
      setGap("");
      setClock(false);
    }
    // finish closes over game; timer edge only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, clock, intro]);

  function finish(rows: ReviewItem[]) {
    const correct = rows.filter((row) => row.ok).length;
    const percent = Math.round((correct / Math.max(1, rows.length)) * 100);
    onDone(game.finish({
      levelId: level.id,
      percent,
      maxCombo: run.maxCombo,
      forgiving: run.forgiving,
      summary: `${correct} of ${rows.length} from the passage.`,
      review: rows,
    }));
  }

  function commit(ok: boolean, row: ReviewItem) {
    if (locked) return;
    setLocked(true);
    run.hit(ok);
    review.current = [...review.current, row];
  }

  async function dealFresh() {
    if (!game.apiKey) {
      setNotice("The forest already has a passage. Add a key under You for a new one.");
      return;
    }
    setBusy(true);
    try {
      const fresh = await generateReading(game.apiKey, game.save.settings.model);
      setPassage({
        ...bank,
        title: fresh.title,
        passage: fresh.passage,
        timedSeconds: undefined,
        vocab: undefined,
        questions: fresh.questions.map((question) => ({ type: "tfng" as const, ...question })),
      });
      setNotice("A new passage is on the table.");
    } catch (error) {
      setNotice(friendlyClaudeError(error));
    } finally {
      setBusy(false);
    }
  }

  if (intro) {
    return (
      <div className="play">
        <PlayBar title={level.title} onExit={onExit} />
        <p className="kicker">{level.boss ? "Boss battle" : `Trail ${level.order}`}</p>
        <h1>{passage.title}</h1>
        <p className="lede">{passage.intro}</p>
        {notice ? <p className="banner">{notice}</p> : null}
        <Button type="button" className="h-12 w-full text-base" disabled={busy} onClick={() => { play("whoosh"); setIntro(false); }}>Enter the passage</Button>
        {level.id === "rea-1" ? <Button type="button" variant="outline" className="h-11 w-full" onClick={() => void dealFresh()}>Fresh passage from Claude</Button> : null}
      </div>
    );
  }

  if (!step) return null;

  return (
    <div className="play">
      <PlayBar title={passage.title} onExit={onExit} hearts={run.hearts} aside={clock ? <Ring seconds={left} max={passage.timedSeconds ?? left} /> : undefined} />
      <article className="paper">
        <p className="kicker">{passage.source}</p>
        {passage.passage.split("\n").filter(Boolean).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
      </article>
      <p className="kicker">{index + 1} / {steps.length}</p>
      {step.kind === "choice" ? (
        <div className="stack">
          <h2>{step.item.prompt}</h2>
          <div className="options">
            {step.item.options.map((option, optionIndex) => {
              const state = !locked ? "" : optionIndex === step.item.answer ? "good" : optionIndex === picked ? "bad" : "";
              return <button key={option} type="button" className={`option ${state}`} disabled={locked} onClick={() => {
                setPicked(optionIndex);
                commit(optionIndex === step.item.answer, { prompt: step.item.prompt, yours: option, correct: step.item.options[step.item.answer] ?? "", ok: optionIndex === step.item.answer, explain: step.item.explain, explainBn: step.item.explainBn });
              }}>{option}</button>;
            })}
          </div>
          {locked ? <Tip en={step.item.explain} bn={step.item.explainBn} show={game.save.settings.bangla} /> : null}
        </div>
      ) : (
        <div className="stack">
          <h2>{step.prompt}</h2>
          <Input value={gap} disabled={locked} className="h-12 text-base" onChange={(event) => setGap(event.target.value)} />
          {locked ? <Tip en={step.explain} bn={step.explainBn} show={game.save.settings.bangla} /> : null}
          {!locked ? <Button type="button" className="h-12" onClick={() => {
            const ok = answersMatch(gap, step.answer, step.accept);
            commit(ok, { prompt: step.prompt, yours: gap || "—", correct: step.answer, ok, explain: step.explain, explainBn: step.explainBn });
          }}>Check</Button> : null}
        </div>
      )}
      {locked ? <Button type="button" className="h-12" onClick={() => {
        if (index + 1 >= steps.length) finish(review.current);
        else {
          const next = steps[index + 1];
          if (next && !next.timed) setClock(false);
          setIndex((value) => value + 1);
          setPicked(null);
          setLocked(false);
          setGap("");
        }
      }}>{index + 1 >= steps.length ? "See the score" : "Next"}</Button> : null}
    </div>
  );
}

function stepsFor(level: ReadingLevel): Step[] {
  const questions: Step[] = level.questions.map((question) => {
    if (question.type === "gap") {
      return { kind: "gap", prompt: question.prompt, answer: String(question.answer), accept: question.accept, explain: question.explain, explainBn: question.explainBn, timed: Boolean(level.timedSeconds) };
    }
    const options = question.options ?? ["TRUE", "FALSE", "NOT GIVEN"];
    const answer = typeof question.answer === "number" ? question.answer : 0;
    return { kind: "choice", timed: Boolean(level.timedSeconds), item: { prompt: question.prompt, options, answer, explain: question.explain, explainBn: question.explainBn } };
  });
  const vocab: Step[] = (level.vocab ?? []).map((item) => ({ kind: "choice", item, timed: false }));
  return [...questions, ...vocab];
}
