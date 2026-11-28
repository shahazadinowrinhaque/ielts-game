import { Heart, Star } from "lucide-react";
import type { ReactNode } from "react";

export function Stars({ value, of = 3 }: { value: number; of?: number }) {
  return (
    <span className="stars" aria-label={`${value} of ${of} stars`}>
      {Array.from({ length: of }, (_, index) => (
        <Star key={index} className={index < value ? "star on" : "star"} aria-hidden />
      ))}
    </span>
  );
}

export function Hearts({ value }: { value: number }) {
  return (
    <span className="hearts" aria-label={`${value} hearts left`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Heart key={index} className={index < value ? "heart on" : "heart"} aria-hidden />
      ))}
    </span>
  );
}

export function Tip({ en, bn, show }: { en: string; bn?: string; show: boolean }) {
  return (
    <p className="tip">
      <span>{en}</span>
      {show && bn ? <span className="bn">{bn}</span> : null}
    </p>
  );
}

export function Ring({ seconds, max }: { seconds: number; max: number }) {
  const ratio = Math.max(0, Math.min(1, seconds / Math.max(1, max)));
  return (
    <div
      className="ring"
      style={{ background: `conic-gradient(var(--gold) ${ratio * 360}deg, var(--line) 0deg)` }}
      aria-label={`${seconds} seconds left`}
    >
      <span>{seconds}</span>
    </div>
  );
}

export function Wave({ active }: { active: boolean }) {
  return (
    <span className={active ? "wave on" : "wave"} aria-hidden>
      <i /><i /><i /><i /><i />
    </span>
  );
}

export function ComboPop({ text }: { text: string | null }) {
  if (!text) return null;
  return <div className="combo" key={text}>{text}</div>;
}

export function PlayBar({ title, onExit, hearts, aside }: { title: string; onExit: () => void; hearts?: number; aside?: ReactNode }) {
  return (
    <header className="playbar">
      <button type="button" className="texty" onClick={onExit}>Map</button>
      <strong>{title}</strong>
      {hearts === undefined ? <span /> : <Hearts value={hearts} />}
      {aside}
    </header>
  );
}

export function Panel({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  return (
    <section className="panel">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h2>{title}</h2>
      {children}
    </section>
  );
}
