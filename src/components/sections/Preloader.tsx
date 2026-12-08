"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Mandala } from "@/components/Ornaments";

/* Lotus line art drawn stroke-by-stroke (pathLength=1 lets us animate 0→1) */
const LOTUS_PATHS = [
  "M60 8 C72 26 72 50 60 66 C48 50 48 26 60 8Z",
  "M60 66 C44 58 36 40 40 22 C52 32 58 48 60 66Z",
  "M60 66 C76 58 84 40 80 22 C68 32 62 48 60 66Z",
  "M60 68 C38 66 22 50 16 34 C34 38 50 50 60 68Z",
  "M60 68 C82 66 98 50 104 34 C86 38 70 50 60 68Z",
  "M26 72 C44 78 76 78 94 72",
  "M14 78 H106",
];

function Door({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <div className={`pl-door jaali absolute inset-y-0 ${left ? "left-0 border-r" : "right-0 border-l"} w-1/2 overflow-hidden border-gold/50 bg-sand`}>
      {/* half of a mandala on each door, meeting in the middle */}
      <div className={`absolute top-1/2 h-[90vmin] w-[90vmin] -translate-y-1/2 ${left ? "-right-[45vmin]" : "-left-[45vmin]"}`}>
        <Mandala className="animate-spin-slow h-full w-full text-gold/25" />
      </div>
      {/* carved panel frame */}
      <div className={`absolute inset-y-[6%] ${left ? "left-[10%] right-[6%]" : "left-[6%] right-[10%]"} rounded-t-[999px] border border-gold/35`} />
      <div className={`absolute inset-y-[8%] ${left ? "left-[12%] right-[8%]" : "left-[8%] right-[12%]"} rounded-t-[999px] border border-dashed border-gold/20`} />
      {/* door handle */}
      <div className={`absolute top-1/2 h-16 w-1.5 -translate-y-1/2 rounded-full bg-gold/70 ${left ? "right-6" : "left-6"}`} />
    </div>
  );
}

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const ctx = gsap.context(() => {
      gsap.set(".pl-stroke", { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap
        .timeline({
          onComplete: () => {
            document.documentElement.style.overflow = "";
            (window as Window & { __nmLoaded?: boolean }).__nmLoaded = true;
            window.dispatchEvent(new Event("nm:loaded"));
          },
        })
        .to(".pl-stroke", { strokeDashoffset: 0, duration: 1.3, stagger: 0.1, ease: "power2.inOut" })
        .fromTo(".pl-lotus-fill", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.9)
        .fromTo(".pl-logo", { opacity: 0, scale: 0.85, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1, ease: "power3.out" }, 0.7)
        .fromTo(".pl-letter", { yPercent: 110 }, { yPercent: 0, stagger: 0.035, duration: 0.8, ease: "expo.out" }, 1.0)
        .fromTo(".pl-tag", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7 }, 1.4)
        .fromTo(".pl-bar", { scaleX: 0 }, { scaleX: 1, duration: 2.2, ease: "power1.inOut" }, 0)
        .to(".pl-center", { opacity: 0, y: -24, duration: 0.5, ease: "power2.in" }, 2.5)
        .to(".pl-door-l", { xPercent: -100, duration: 1.3, ease: "expo.inOut" }, 2.8)
        .to(".pl-door-r", { xPercent: 100, duration: 1.3, ease: "expo.inOut" }, 2.8)
        .to(".pl-glow", { opacity: 0.9, scale: 1.4, duration: 0.6, ease: "power2.out" }, 2.75)
        .to(".pl-glow", { opacity: 0, duration: 0.8 }, 3.2)
        .set(root.current, { display: "none" });
    }, root);
    return () => {
      ctx.revert();
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden">
      <div className="pl-door-l absolute inset-0"><Door side="left" /></div>
      <div className="pl-door-r absolute inset-0"><Door side="right" /></div>
      {/* golden light spilling through the opening doors */}
      <div className="pl-glow pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[12vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#fff4d6,rgba(242,212,138,.5),transparent)] opacity-0 blur-xl" />

      <div className="pl-center absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="relative">
          <Image src="/brand/emblem.png" alt="NM Collections" width={220} height={217} priority className="pl-logo relative z-10 mx-auto h-auto w-[30vmin] max-w-[190px]" />
          <svg viewBox="0 0 120 82" className="-mt-4 h-auto w-[40vmin] max-w-[250px] text-gold" fill="none" aria-hidden>
            {LOTUS_PATHS.slice(0, 5).map((d, i) => (
              <path key={`f${i}`} d={d} className="pl-lotus-fill" fill={i === 0 ? "rgba(194,24,91,.10)" : "rgba(176,131,40,.08)"} />
            ))}
            {LOTUS_PATHS.map((d, i) => (
              <path key={i} d={d} pathLength={1} className="pl-stroke" stroke="currentColor" strokeWidth={i > 4 ? 0.6 : 0.9} strokeLinecap="round" />
            ))}
          </svg>
        </div>
        <p className="mt-6 flex overflow-hidden font-display text-2xl tracking-[0.35em] text-maroon md:text-3xl">
          {"NM COLLECTIONS".split("").map((c, i) => (
            <span key={i} className="pl-letter inline-block">{c === " " ? " " : c}</span>
          ))}
        </p>
        <p className="pl-tag mt-2 font-script text-3xl text-magenta-2 md:text-4xl">Elegance is our Tradition</p>
        <div className="mt-8 h-px w-40 overflow-hidden bg-gold/20">
          <div className="pl-bar h-full w-full origin-left bg-gold" />
        </div>
      </div>
    </div>
  );
}
