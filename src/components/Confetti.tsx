import { useEffect, useRef } from "react";

export function Confetti({ fire }: { fire: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fire || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    const colors = ["#f0b429", "#2ec4b6", "#f4efe4", "#e07a5f", "#7dce82"];
    const bits = Array.from({ length: 90 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.2,
      vx: (Math.random() - 0.5) * 8,
      vy: -Math.random() * 10 - 4,
      g: 0.18 + Math.random() * 0.12,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)] ?? "#f0b429",
      spin: Math.random() * 0.3,
      a: Math.random() * Math.PI,
    }));
    let frame = 0;
    let raf = 0;
    const draw = () => {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const bit of bits) {
        bit.vy += bit.g;
        bit.x += bit.vx;
        bit.y += bit.vy;
        bit.a += bit.spin;
        ctx.save();
        ctx.translate(bit.x, bit.y);
        ctx.rotate(bit.a);
        ctx.fillStyle = bit.color;
        ctx.fillRect(-bit.w / 2, -bit.h / 2, bit.w, bit.h);
        ctx.restore();
      }
      if (frame < 90) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [fire]);

  if (!fire) return null;
  return <canvas ref={ref} className="confetti" aria-hidden />;
}
