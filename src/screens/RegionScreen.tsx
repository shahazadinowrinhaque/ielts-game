import { Lock } from "lucide-react";
import { Stars } from "@/components/Bits.tsx";
import { LEVELS } from "@/game/content.ts";
import { REGIONS, isUnlocked } from "@/game/logic.ts";
import { useGame } from "@/game/store.tsx";
import type { Skill } from "@/game/types.ts";

export function RegionScreen({ skill, onPlay, onBack }: { skill: Skill; onPlay: (id: string) => void; onBack: () => void }) {
  const { save } = useGame();
  const region = REGIONS.find((item) => item.skill === skill)!;
  const levels = LEVELS.filter((level) => level.skill === skill);

  return (
    <div className="region-screen">
      <button type="button" className="texty" onClick={onBack}>Back to the map</button>
      <p className="kicker">{region.kicker}</p>
      <h1>{region.name}</h1>
      <p className="lede">{region.tagline}</p>
      <ol className="levels">
        {levels.map((level) => {
          const open = isUnlocked(level, save.stars, LEVELS);
          const stars = save.stars[level.id] ?? 0;
          return (
            <li key={level.id}>
              <button type="button" className={open ? "level-row" : "level-row locked"} disabled={!open} onClick={() => onPlay(level.id)}>
                <span className="ord">{level.boss ? "Boss" : level.order}</span>
                <span>
                  <strong>{level.title}</strong>
                  <small>{level.blurb}</small>
                  <small>{level.minutes} min</small>
                </span>
                {open ? <Stars value={stars} /> : <Lock size={18} />}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
