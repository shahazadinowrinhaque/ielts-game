import { useEffect } from "react";
import { Confetti } from "@/components/Confetti.tsx";
import { Stars, Tip } from "@/components/Bits.tsx";
import { Button } from "@/components/ui/button.tsx";
import { LEVELS } from "@/game/content.ts";
import { badgeName, displayBand, isUnlocked } from "@/game/logic.ts";
import { play } from "@/game/audio.ts";
import { useGame } from "@/game/store.tsx";
import type { ResultView } from "@/game/types.ts";

export function ResultsScreen({ result, onMap, onAgain, onNext }: { result: ResultView; onMap: () => void; onAgain: () => void; onNext: (id: string) => void }) {
  const { save } = useGame();
  const level = LEVELS.find((item) => item.id === result.levelId);
  const next = level ? LEVELS.find((item) => item.skill === level.skill && item.order === level.order + 1) : undefined;
  const nextOpen = next ? isUnlocked(next, save.stars, LEVELS) : false;

  useEffect(() => {
    play(result.stars >= 2 ? "fanfare" : "coin");
  }, [result.stars]);

  return (
    <div className="play results">
      <Confetti fire={result.stars >= 2} />
      <p className="kicker">{level?.boss ? "Boss report" : "Trail report"}</p>
      <h1>{result.stars > 0 ? level?.title : "Not cleared"}</h1>
      <Stars value={result.stars} />
      <p className="lede">{result.summary}</p>
      <div className="reward-row">
        <span>+{result.xp} XP</span>
        <span>+{result.coins} coins</span>
        {result.band ? <span>Band {displayBand(result.band)}</span> : null}
        {result.questBonus > 0 ? <span>Quest +{result.questBonus}</span> : null}
      </div>
      {result.levelledUp ? <p className="banner good">Level {result.level}. The map got a little bigger.</p> : null}
      {result.streakNote ? <p className="banner">{result.streakNote}</p> : null}
      {result.forgiving ? <p className="banner">Hearts ran out. You still finished. Rewards are lighter until a combo brings one back.</p> : null}
      {result.maxCombo >= 3 ? <p className="fine">Best combo ×{result.maxCombo}</p> : null}
      {result.newBadges.length > 0 ? <p className="banner good">New badge: {result.newBadges.map(badgeName).join(", ")}</p> : null}
      {result.report ? <Report report={result.report} bangla={save.settings.bangla} /> : null}
      {result.review.length > 0 ? (
        <div className="stack">
          {result.review.map((row, index) => (
            <article key={`${row.prompt}-${index}`} className={row.ok ? "review ok" : "review"}>
              <strong>{row.ok ? "Caught" : "Missed"}</strong>
              <p>{row.prompt}</p>
              <p>You: {row.yours}</p>
              {!row.ok ? <p>Better: {row.correct}</p> : null}
              {row.explain ? <Tip en={row.explain} bn={row.explainBn} show={save.settings.bangla} /> : null}
            </article>
          ))}
        </div>
      ) : null}
      <div className="stack">
        {next && nextOpen ? <Button type="button" className="h-12 text-base" onClick={() => onNext(next.id)}>Next trail</Button> : null}
        <Button type="button" variant="outline" className="h-11" onClick={onAgain}>Run it again</Button>
        <Button type="button" variant="ghost" className="h-11" onClick={onMap}>Back to the map</Button>
      </div>
    </div>
  );
}

function Report({ report, bangla }: { report: NonNullable<ResultView["report"]>; bangla: boolean }) {
  return (
    <div className="stack">
      <p className="fine">{report.source === "claude" ? "Marked by Claude." : "Marked by the offline coach."} {report.notice}</p>
      <div className="criteria">
        {report.criteria.map((item) => (
          <div key={item.name}>
            <span>{item.name}</span>
            <b>{displayBand(item.band)}</b>
            <i><em style={{ width: `${(item.band / 9) * 100}%` }} /></i>
          </div>
        ))}
      </div>
      <article className="paper"><p className="kicker">Keep this</p><p>{report.strength}</p></article>
      <article className="paper"><p className="kicker">Change this</p><p>{report.fix}</p></article>
      <article className="paper"><p className="kicker">Band 7 version</p><p>{report.upgrade}</p></article>
      {bangla ? <p className="bn block">{report.bangla}</p> : null}
      {report.pronunciationNote ? <p className="fine">{report.pronunciationNote}</p> : null}
      {report.mistakes.map((mistake) => (
        <p key={mistake.issue} className="review">{mistake.excerpt ? `“${mistake.excerpt}” ` : ""}{mistake.issue} Try: {mistake.better}</p>
      ))}
      <p className="fine">This band is practice, not a test-centre result. The official score is decided by a human examiner.</p>
    </div>
  );
}
