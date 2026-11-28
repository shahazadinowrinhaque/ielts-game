import { Flame } from "lucide-react";
import { Avatar } from "@/components/Avatar.tsx";
import { LEVELS } from "@/game/content.ts";
import { REGIONS, daysUntilExam, displayBand, levelProgress, questViews, todayISO, visibleStreak } from "@/game/logic.ts";
import { useGame } from "@/game/store.tsx";
import { EXAM_LABEL, TARGET_BAND, type Skill } from "@/game/types.ts";

export function MapScreen({ onRegion, onQuests }: { onRegion: (skill: Skill) => void; onQuests: () => void }) {
  const { save } = useGame();
  const today = todayISO();
  const progress = levelProgress(save.xp);
  const streak = visibleStreak(save.streak, save.lastPlayDate, save.streakFreezes, today);
  const days = daysUntilExam(today);
  const quests = questViews(save, today);

  return (
    <div className="map-screen">
      <header className="topbar">
        <Avatar equipped={save.equipped} size={52} />
        <div>
          <p className="kicker">Sohag · level {progress.level}</p>
          <div className="xp"><span style={{ width: `${(progress.into / progress.need) * 100}%` }} /></div>
        </div>
        <div className="pills">
          <span className="pill">{save.coins} coins</span>
          <span className={streak > 0 ? "pill flame" : "pill"}><Flame size={14} /> {streak}</span>
        </div>
      </header>

      <section className="hero">
        <p className="kicker">Academic · {EXAM_LABEL}</p>
        <h1>IELTS Quest</h1>
        <p className="lede">
          {days > 0 ? `${days} days until the exam.` : days === 0 ? "Exam day. Walk in steady." : "The date has passed. The trails are still open."} Target band {TARGET_BAND.toFixed(1)}.
        </p>
        <div className="meters">
          {REGIONS.map((region) => (
            <button key={region.skill} type="button" className={`meter ${region.skill}`} onClick={() => onRegion(region.skill)}>
              <span>{region.name.split(" ")[0]}</span>
              <b>{displayBand(save.bands[region.skill])}</b>
              <i><em style={{ width: `${((save.bands[region.skill] - 4) / 5) * 100}%` }} /></i>
            </button>
          ))}
        </div>
        <button type="button" className="quest-strip" onClick={onQuests}>
          {quests.map((quest) => (
            <span key={quest.id} className={quest.done ? "done" : ""}>{quest.done ? "✓" : "○"} {quest.title}</span>
          ))}
        </button>
      </section>

      <ol className="trail">
        {REGIONS.map((region) => {
          const levels = LEVELS.filter((level) => level.skill === region.skill);
          const stars = levels.reduce((sum, level) => sum + (save.stars[level.id] ?? 0), 0);
          return (
            <li key={region.skill}>
              <button type="button" className={`region ${region.skill}`} onClick={() => onRegion(region.skill)}>
                <RegionArt skill={region.skill} />
                <div>
                  <p className="kicker">{region.kicker}</p>
                  <h2>{region.name}</h2>
                  <p>{region.tagline}</p>
                  <small>{stars}/12 stars · band {displayBand(save.bands[region.skill])}</small>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function RegionArt({ skill }: { skill: Skill }) {
  if (skill === "speaking") {
    return (
      <svg viewBox="0 0 88 72" className="art" aria-hidden>
        <path d="M4 62 L28 22 L40 40 L54 12 L84 62 Z" />
        <circle cx="64" cy="18" r="6" />
      </svg>
    );
  }
  if (skill === "listening") {
    return (
      <svg viewBox="0 0 88 72" className="art" aria-hidden>
        <path d="M4 40c14-16 22 8 36-4 12-10 18 12 44-6v30H4z" />
        <path d="M8 52c12-8 18 6 30-2 10-6 16 8 34-4" />
      </svg>
    );
  }
  if (skill === "reading") {
    return (
      <svg viewBox="0 0 88 72" className="art" aria-hidden>
        <path d="M18 62V28l14-16 14 16v34" />
        <path d="M44 62V34l12-12 16 16v24" />
        <circle cx="24" cy="16" r="4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 72" className="art" aria-hidden>
      <path d="M16 62V30h12V18h10v12h12v32" />
      <path d="M30 18V8h6v10" />
    </svg>
  );
}
