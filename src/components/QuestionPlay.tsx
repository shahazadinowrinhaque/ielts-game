import { useRef, useState } from "react";
import { ComboPop, Tip } from "@/components/Bits.tsx";
import { useRun } from "@/game/useRun.ts";
import type { Mcq, ReviewItem } from "@/game/types.ts";
import { Button } from "@/components/ui/button.tsx";

export function QuestionPlay({
  items,
  showBangla,
  conceal = false,
  onDone,
}: {
  items: Mcq[];
  showBangla: boolean;
  conceal?: boolean;
  onDone: (review: ReviewItem[], percent: number, maxCombo: number, forgiving: boolean) => void;
}) {
  const run = useRun();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const review = useRef<ReviewItem[]>([]);
  const item = items[index];
  if (!item) return null;

  function choose(option: number) {
    if (picked !== null) return;
    const ok = option === item.answer;
    run.hit(ok, conceal);
    setPicked(option);
    review.current.push({
      prompt: item.prompt,
      yours: item.options[option] ?? "",
      correct: item.options[item.answer] ?? "",
      ok,
      explain: item.explain,
      explainBn: item.explainBn,
    });
  }

  function next() {
    if (picked === null) return;
    run.setPop(null);
    if (index + 1 >= items.length) {
      const correct = review.current.filter((row) => row.ok).length;
      onDone(review.current, Math.round((correct / Math.max(1, items.length)) * 100), run.maxCombo, run.forgiving);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  }

  return (
    <div className="stack">
      <div className="row-between">
        <span className="kicker">{index + 1} / {items.length}</span>
        {conceal ? null : <ComboPop text={run.pop} />}
      </div>
      <h2 className="prompt">{item.prompt}</h2>
      <div className="options">
        {item.options.map((option, optionIndex) => {
          const state = conceal || picked === null ? "" : optionIndex === item.answer ? "good" : optionIndex === picked ? "bad" : "";
          return (
            <button key={option} type="button" className={`option ${state}`} onClick={() => choose(optionIndex)} disabled={picked !== null}>
              {option}
            </button>
          );
        })}
      </div>
      {picked !== null && !conceal ? <Tip en={item.explain} bn={item.explainBn} show={showBangla} /> : null}
      {picked !== null && conceal ? <p className="fine">Locked in. The answer stays hidden until you both finish.</p> : null}
      {picked !== null ? <Button type="button" className="h-12 w-full text-base" onClick={next}>{index + 1 === items.length ? "See the score" : "Next"}</Button> : null}
    </div>
  );
}
