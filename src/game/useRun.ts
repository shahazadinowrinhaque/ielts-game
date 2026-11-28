import { useRef, useState } from "react";
import { buzz, play } from "./audio.ts";

export function useRun() {
  const [hearts, setHearts] = useState(5);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [forgiving, setForgiving] = useState(false);
  const [pop, setPop] = useState<string | null>(null);
  const comboRef = useRef(0);
  const heartsRef = useRef(5);
  const popTimer = useRef(0);

  function flash(text: string) {
    setPop(text);
    window.clearTimeout(popTimer.current);
    popTimer.current = window.setTimeout(() => setPop(null), 900);
  }

  function hit(ok: boolean, silent = false) {
    if (ok) {
      const next = comboRef.current + 1;
      comboRef.current = next;
      setCombo(next);
      setMaxCombo((value) => Math.max(value, next));
      if (next >= 3 && next % 3 === 0) {
        heartsRef.current = Math.min(5, heartsRef.current + 1);
        setHearts(heartsRef.current);
        setForgiving(false);
      }
      if (!silent) {
        flash(next >= 2 ? `Combo ×${next}` : "Nice");
        play(next >= 3 ? "combo" : "ok");
        buzz(10);
      }
      return;
    }
    comboRef.current = 0;
    setCombo(0);
    const nextHearts = Math.max(0, heartsRef.current - 1);
    heartsRef.current = nextHearts;
    setHearts(nextHearts);
    if (nextHearts === 0) setForgiving(true);
    if (!silent) {
      flash(nextHearts === 0 ? "Hearts gone. Finish anyway." : "Not quite");
      play("bad");
      buzz([18, 30, 18]);
    }
  }

  return { hearts, combo, maxCombo, forgiving, pop, setPop, hit };
}
