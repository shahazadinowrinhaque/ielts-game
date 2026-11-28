import { BADGES, questViews, todayISO, visibleStreak } from "@/game/logic.ts";
import { useGame } from "@/game/store.tsx";

export function QuestScreen() {
  const { save } = useGame();
  const today = todayISO();
  const quests = questViews(save, today);
  const streak = visibleStreak(save.streak, save.lastPlayDate, save.streakFreezes, today);
  return (
    <div className="page">
      <p className="kicker">Today</p>
      <h1>{streak > 0 ? `${streak}-day flame` : "Light the flame"}</h1>
      <p className="lede">{save.streakFreezes > 0 ? `${save.streakFreezes} freeze${save.streakFreezes > 1 ? "s" : ""} in your pocket.` : "A missed day puts the flame out, unless a freeze is holding it."}</p>
      <div className="stack">
        {quests.map((quest) => (
          <article key={quest.id} className={quest.done ? "quest done" : "quest"}>
            <div className="row-between"><strong>{quest.title}</strong><span>+{quest.reward}</span></div>
            <p>{quest.detail}</p>
            <div className="xp"><span style={{ width: `${(quest.progress / quest.target) * 100}%` }} /></div>
            <small>{quest.progress}/{quest.target}{quest.done ? " · paid" : ""}</small>
          </article>
        ))}
      </div>
      <h2>Badges</h2>
      <div className="badges">
        {BADGES.map((badge) => {
          const owned = save.badges.includes(badge.id);
          return <article key={badge.id} className={owned ? "badge owned" : "badge"}><strong>{badge.name}</strong><p>{badge.desc}</p></article>;
        })}
      </div>
    </div>
  );
}
