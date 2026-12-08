"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Mandala } from "@/components/Ornaments";

function Door({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <div className={`pl-door bg-royal absolute inset-y-0 ${left ? "left-0 border-r" : "right-0 border-l"} w-1/2 overflow-hidden border-gold-light/50`}>
      <div className="jaali absolute inset-0 opacity-60" />
      {/* half of a mandala on each door, meeting in the middle */}
      <div className={`absolute top-1/2 h-[90vmin] w-[90vmin] -translate-y-1/2 ${left ? "-right-[45vmin]" : "-left-[45vmin]"}`}>
        <Mandala className="animate-spin-slow h-full w-full text-gold-light/20" />
      </div>
      {/* carved panel frame */}
      <div className={`absolute inset-y-[6%] ${left ? "left-[10%] right-[6%]" : "left-[6%] right-[10%]"} rounded-t-[999px] border border-gold-light/35`} />
      <div className={`absolute inset-y-[8%] ${left ? "left-[12%] right-[8%]" : "left-[8%] right-[12%]"} rounded-t-[999px] border border-dashed border-gold-light/20`} />
      {/* door handle */}
      <div className={`absolute top-[86%] h-14 w-1.5 -translate-y-1/2 rounded-full bg-gold-light/80 shadow-[0_0_12px_rgba(242,212,138,.6)] ${left ? "right-6" : "left-6"}`} />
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
        .fromTo(".pl-disc", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.1, ease: "expo.out" }, 0.2)
        .to(".pl-dots", { rotate: 90, duration: 3, ease: "none" }, 0)
        .fromTo(".pl-logo", { opacity: 0, scale: 0.8, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "power3.out" }, 0.6)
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
        {/* gold medallion: rings draw in, the logo appears alone in the centre */}
        <div className="relative flex h-[min(46vmin,300px)] w-[min(46vmin,300px)] items-center justify-center">
          <div className="pl-disc absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_40%,#7a1840_0%,#4a1028_70%,#3d0c22_100%)] shadow-[0_0_60px_rgba(242,212,138,.25),inset_0_0_40px_rgba(0,0,0,.35)]" />
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-gold-light" fill="none" aria-hidden>
            <circle cx="100" cy="100" r="96" pathLength={1} className="pl-stroke" stroke="currentColor" strokeWidth="0.8" transform="rotate(-90 100 100)" />
            <circle cx="100" cy="100" r="88" pathLength={1} className="pl-stroke" stroke="currentColor" strokeWidth="1.6" transform="rotate(90 100 100)" />
            <circle cx="100" cy="100" r="83" pathLength={1} className="pl-stroke" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.6" transform="rotate(-90 100 100)" />
          </svg>
          <svg viewBox="0 0 200 200" className="pl-dots absolute inset-0 h-full w-full text-gold-light" aria-hidden>
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2;
              return <circle key={i} cx={100 + Math.cos(a) * 92} cy={100 + Math.sin(a) * 92} r={i % 2 ? 0.9 : 1.6} fill="currentColor" opacity={i % 2 ? 0.5 : 0.9} />;
            })}
          </svg>
          <Image src="/brand/emblem.png" alt="NM Collections" width={220} height={217} priority
            className="pl-logo relative z-10 h-auto w-[62%] drop-shadow-[0_4px_18px_rgba(0,0,0,.45)]" />
        </div>
        <p className="gold-foil-light mt-8 flex overflow-hidden font-display text-2xl tracking-[0.35em] md:text-3xl">
          {"NM COLLECTIONS".split("").map((c, i) => (
            <span key={i} className="pl-letter gold-foil-light inline-block">{c === " " ? " " : c}</span>
          ))}
        </p>
        <p className="pl-tag mt-2 font-script text-3xl text-[#f6a9bf] md:text-4xl">Elegance is our Tradition</p>
        <div className="mt-8 h-px w-40 overflow-hidden bg-gold-light/20">
          <div className="pl-bar h-full w-full origin-left bg-gold-light" />
        </div>
      </div>
    </div>
  );
}
