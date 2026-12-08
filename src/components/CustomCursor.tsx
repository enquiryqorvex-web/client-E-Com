"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const d = dot.current!, r = ring.current!;
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 1 });
    const dx = gsap.quickTo(d, "x", { duration: 0.1 }), dy = gsap.quickTo(d, "y", { duration: 0.1 });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });
    const move = (e: MouseEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); };
    const over = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest("a,button,[data-cursor]");
      const label = (t as HTMLElement | null)?.dataset?.cursor;
      gsap.to(r, { scale: t ? (label ? 2.6 : 1.8) : 1, backgroundColor: label ? "rgba(217,178,91,.9)" : "rgba(0,0,0,0)", duration: 0.35 });
      r.dataset.label = label ?? "";
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseover", over); };
  }, []);

  return (
    <>
      <div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-9 w-9 rounded-full border border-gold/60 opacity-0 md:block
        after:absolute after:inset-0 after:flex after:items-center after:justify-center after:text-[5px] after:uppercase after:tracking-[.2em] after:text-ivory after:content-[attr(data-label)]" />
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-1.5 w-1.5 rounded-full bg-gold opacity-0 md:block" />
    </>
  );
}
