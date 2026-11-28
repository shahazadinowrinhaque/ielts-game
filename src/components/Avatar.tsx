import type { Equipped } from "@/game/types.ts";

export function Avatar({ equipped, size = 72 }: { equipped: Equipped; size?: number }) {
  const hat = equipped.hat === "cap";
  const glasses = equipped.glasses === "glasses";
  const scarf = equipped.scarf === "scarf";
  const pen = equipped.pen === "pen";
  return (
    <svg className="avatar" viewBox="0 0 80 80" width={size} height={size} role="img" aria-label="Sohag">
      <circle cx="40" cy="40" r="38" fill="var(--card)" />
      <path d="M14 62c6-12 16-16 26-16s20 4 26 16" fill="#1f6f78" />
      <path d="M28 46h24l-3 10H31z" fill="#f4efe4" />
      <circle cx="40" cy="34" r="14" fill="#d4926a" />
      <path d="M26 32c2-10 8-16 14-16 7 0 13 6 15 16-4-3-8-4-15-4s-11 1-14 4z" fill="#2a211c" />
      <circle cx="35" cy="35" r="1.4" fill="#2a211c" />
      <circle cx="45" cy="35" r="1.4" fill="#2a211c" />
      <path d="M35 41c2 2.2 8 2.2 10 0" fill="none" stroke="#7a4332" strokeWidth="1.4" strokeLinecap="round" />
      {scarf ? <path d="M30 48c6 4 14 4 20 0l2 8-8 3-8-2z" fill="#2a9d8f" /> : null}
      {hat ? <path d="M24 30c2-12 10-16 16-16s14 5 16 16c-8-3-24-3-32 0zM22 30h36v3H22z" fill="#f0b429" /> : null}
      {glasses ? <g fill="none" stroke="#1c2430" strokeWidth="1.6"><circle cx="35" cy="35.5" r="4" /><circle cx="45" cy="35.5" r="4" /><path d="M39 35.5h2" /></g> : null}
      {pen ? <rect x="50" y="54" width="3" height="12" rx="1" fill="#c4841d" transform="rotate(18 51 60)" /> : null}
    </svg>
  );
}
