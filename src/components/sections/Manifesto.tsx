"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Divider, Paisley } from "@/components/Ornaments";

const text =
  "At NM Collections, every salwar, kurti and dupatta is chosen to celebrate the woman who wears it — rooted in tradition, styled for today, and made to feel like home.";
const accent = ["salwar,", "kurti", "dupatta", "tradition,", "home."];

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(".mf-word", { opacity: 0.12 }, {
        opacity: 1, stagger: 0.1, ease: "none",
        scrollTrigger: { trigger: ".mf-text", start: "top 80%", end: "bottom 45%", scrub: true },
      });
      gsap.fromTo(".mf-paisley", { rotate: -20, y: 80 }, {
        rotate: 15, y: -80, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="story" ref={root} className="bg-rose-silk relative overflow-hidden">
      <div className="mf-paisley pointer-events-none absolute -left-10 top-20">
        <Paisley className="h-72 w-52 text-gold/15 md:h-[420px] md:w-[300px]" />
      </div>
      <div className="mf-paisley pointer-events-none absolute -right-6 bottom-10">
        <Paisley className="h-60 w-44 -scale-x-100 text-magenta/30" />
      </div>
      <div className="relative mx-auto grid max-w-[1440px] gap-10 px-5 py-32 md:grid-cols-12 md:px-10 md:py-48">
        <div className="md:col-span-3">
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">(01) — Our Promise</p>
          <Divider className="mt-6 max-w-[10rem]" />
        </div>
        <p className="mf-text font-serif text-4xl font-light leading-[1.18] md:col-span-9 md:text-6xl">
          {text.split(" ").map((w, i) => (
            <span key={i} className={`mf-word ${accent.includes(w) ? "italic text-gold-2" : ""}`}>{w} </span>
          ))}
        </p>
      </div>
    </section>
  );
}
