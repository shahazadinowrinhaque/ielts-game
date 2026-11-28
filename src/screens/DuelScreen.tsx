import { useEffect, useRef, useState } from "react";
import { QuestionPlay } from "@/components/QuestionPlay.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { DUELS } from "@/game/content.ts";
import { play } from "@/game/audio.ts";
import { englishVoiceAvailable, speakScript, stopSpeaking, ttsSupported } from "@/game/speech.ts";
import { useGame } from "@/game/store.tsx";
import type { ReviewItem } from "@/game/types.ts";

export function DuelScreen() {
  const game = useGame();
  const [packId, setPackId] = useState<string | null>(null);
  const [names, setNames] = useState(["Sohag", "Nowrin"]);
  const [turn, setTurn] = useState<0 | 1 | "pass" | "done">(0);
  const scores = useRef<[number, number]>([0, 0]);
  const pack = DUELS.find((item) => item.id === packId) ?? null;

  function reset(id: string | null) {
    stopSpeaking();
    scores.current = [0, 0];
    setPackId(id);
    setTurn(0);
  }

  if (!pack || turn === "done") {
    const [a, b] = scores.current;
    const winner = a === b ? "Draw" : a > b ? names[0] : names[1];
    return (
      <div className="page">
        <p className="kicker">Pass and play</p>
        <h1>Duel</h1>
        <p className="lede">Same round, one phone. Sohag goes first. Nowrin doesn't look.</p>
        {turn === "done" && pack ? (
          <article className="paper">
            <h2>{winner === "Draw" ? "A draw. Rematch?" : `${winner} takes it.`}</h2>
            <p>{names[0]} {a}% · {names[1]} {b}%</p>
          </article>
        ) : null}
        <label className="field">Nowrin's name<Input value={names[1] ?? ""} onChange={(event) => setNames([names[0] ?? "Sohag", event.target.value || "Nowrin"])} className="h-11 text-base" /></label>
        <div className="stack">
          {DUELS.map((item) => (
            <button key={item.id} type="button" className="level-row" onClick={() => reset(item.id)}>
              <span><strong>{item.title}</strong><small>{item.blurb}</small></span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (turn === "pass") {
    return (
      <div className="play">
        <h1>Pass the phone</h1>
        <p className="lede">{names[0]} is done. {names[1]}, your turn. Same questions. No peeking at the score.</p>
        <Button type="button" className="h-12 text-base" onClick={() => setTurn(1)}>{names[1]} is ready</Button>
      </div>
    );
  }

  const player = turn;
  return (
    <div className="play">
      <p className="kicker">{names[player]} · {pack.title}</p>
      {pack.script && player === 0 ? <DuelAudio script={pack.script} /> : null}
      {pack.script && player === 1 ? <DuelAudio script={pack.script} /> : null}
      <QuestionPlay
        key={`${pack.id}-${player}`}
        items={pack.items}
        conceal
        showBangla={game.save.settings.bangla}
        onDone={(_review: ReviewItem[], percent: number) => {
          scores.current[player] = percent;
          play("ok");
          if (player === 0) setTurn("pass");
          else {
            game.duel(scores.current[0] - scores.current[1]);
            setTurn("done");
          }
        }}
      />
    </div>
  );
}

function DuelAudio({ script }: { script: { speaker: string; text: string }[] }) {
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

  if (voice === false || showScript) {
    return (
      <article className="paper">
        <p className="kicker">{voice === false ? "No English voice. Read it once." : "Script, because the speaker stayed silent."}</p>
        {script.map((line) => <p key={line.text}><strong>{line.speaker}. </strong>{line.text}</p>)}
      </article>
    );
  }
  return (
    <div className="stack">
      <Button type="button" variant="outline" disabled={playing || voice === null} onClick={() => {
        setPlaying(true);
        const run = speakScript(script);
        cancel.current = run.cancel;
        void run.done.then(() => setPlaying(false));
      }}>{voice === null ? "Checking the speaker" : playing ? "Playing" : "Hear the briefing"}</Button>
      <button type="button" className="texty" onClick={() => { cancel.current?.(); setPlaying(false); setShowScript(true); }}>I can't hear it</button>
    </div>
  );
}
