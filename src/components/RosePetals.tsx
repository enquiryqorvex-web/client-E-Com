"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/* Falling rose petals over the whole site: a lightweight 2D canvas, no 3D cost. */

const PALETTES = [
  ["#f6b3c4", "#c2185b"], // rose pink
  ["#e0475f", "#8e0f2c"], // deep red
  ["#fbd3dc", "#e07a95"], // blush
  ["#f28fa8", "#b3123f"], // rose
  ["#ffe3ea", "#f09ab3"], // pale pink
];

type Petal = {
  x: number; y: number; size: number;
  vy: number; sway: number; swayAmp: number; phase: number;
  rot: number; vr: number; flip: number; vf: number;
  pal: number; alpha: number;
};

export default function RosePetals() {
  const ref = useRef<HTMLCanvasElement>(null);
  // keep forms and order pages calm: the petals fade out there
  const quiet = /^\/(checkout|account|order)/.test(usePathname());

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, raf = 0, last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = w < 768 ? 14 : 26;
    const spawn = (p: Partial<Petal> = {}, top = false): Petal => ({
      x: Math.random() * w,
      y: top ? -40 - Math.random() * 120 : Math.random() * h,
      size: 10 + Math.random() * 14,
      vy: 28 + Math.random() * 38,
      sway: 0.6 + Math.random() * 0.9,
      swayAmp: 18 + Math.random() * 40,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 1.6,
      flip: Math.random() * Math.PI * 2,
      vf: 1.2 + Math.random() * 2.2,
      pal: Math.floor(Math.random() * PALETTES.length),
      alpha: 0.75 + Math.random() * 0.25,
      ...p,
    });
    const petals: Petal[] = Array.from({ length: count }, () => spawn());

    // a rose petal: broad and rounded with a soft notch at the top
    const drawPetal = (p: Petal, t: number) => {
      const s = p.size;
      const x = p.x + Math.sin(t * p.sway + p.phase) * p.swayAmp;
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.flip) * 0.85 + 0.15 * Math.sign(Math.cos(p.flip) || 1), 1); // tumbling in 3D
      ctx.globalAlpha = p.alpha;
      const [light, dark] = PALETTES[p.pal];
      const g = ctx.createRadialGradient(-s * 0.15, -s * 0.1, s * 0.1, 0, 0, s * 0.95);
      g.addColorStop(0, light);
      g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.55);
      ctx.bezierCurveTo(-s * 0.95, s * 0.15, -s * 0.7, -s * 0.75, -s * 0.08, -s * 0.48);
      ctx.quadraticCurveTo(0, -s * 0.38, s * 0.08, -s * 0.48);
      ctx.bezierCurveTo(s * 0.7, -s * 0.75, s * 0.95, s * 0.15, 0, s * 0.55);
      ctx.fill();
      // soft centre vein
      ctx.globalAlpha = p.alpha * 0.25;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.45);
      ctx.quadraticCurveTo(s * 0.06, 0, 0, -s * 0.32);
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.flip += p.vf * dt;
        if (p.y > h + 40) petals[i] = spawn({}, true);
        drawPetal(p, t);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none fixed inset-0 z-[40] h-full w-full transition-opacity duration-700 ${quiet ? "opacity-0" : ""}`} />;
}
