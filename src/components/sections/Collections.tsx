"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { categories } from "@/lib/products";
import { Divider, Mandala } from "@/components/Ornaments";

export default function Collections({ counts }: { counts: Record<string, number> }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      const tween = gsap.to(t, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      gsap.utils.toArray<HTMLElement>(".col-img").forEach((img) => {
        gsap.fromTo(img, { xPercent: -12 }, {
          xPercent: 12, ease: "none",
          scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
        });
      });
      const st = { trigger: root.current, start: "top top", end: () => `+=${dist()}`, scrub: true };
      gsap.to(".col-progress", { scaleX: 1, ease: "none", scrollTrigger: st });
      gsap.to(".col-mandala", { rotate: 180, ease: "none", scrollTrigger: st });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="collections" ref={root} className="bg-royal relative overflow-hidden text-ivory md:h-screen">
      <div className="jaali pointer-events-none absolute inset-0 opacity-50" />
      <div className="col-mandala pointer-events-none absolute -left-60 top-[calc(50%-320px)] h-[640px] w-[640px]">
        <Mandala className="h-full w-full text-gold-light/15" />
      </div>
      <div ref={track} className="relative flex h-full flex-col gap-6 px-5 py-20 md:w-max md:flex-row md:items-center md:gap-10 md:px-10 md:py-0">
        <div className="flex shrink-0 flex-col justify-center md:w-[34vw] md:pr-10">
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold-light">(02) — Collections</p>
          <h2 className="mt-6 font-display text-5xl leading-[1.05] md:text-7xl">
            <span className="gold-foil-light">Woven</span>
            <br />
            with <span className="font-script text-6xl normal-case text-[#f6a9bf] md:text-8xl">grace</span>
          </h2>
          <Divider className="mt-8 max-w-xs" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
            From soft everyday salwars to grand festive wear — scroll through our edits.
          </p>
        </div>

        {categories.map((c, i) => (
          <Link key={c.name} href={`/shop?c=${c.name}`} data-cursor="Explore"
            className="group relative block h-[70vh] shrink-0 overflow-hidden rounded-t-[999px] border border-gold-light/30 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)] md:h-[74vh] md:w-[32vw]">
            <div className="col-img absolute -inset-x-[15%] inset-y-0">
              <Image src={c.image} alt={c.title} fill sizes="(max-width:768px) 100vw, 40vw"
                className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#3d0c22] via-[#3d0c22]/20 to-transparent" />
            <div className="pointer-events-none absolute inset-3 rounded-t-[999px] border border-gold-light/35 transition-colors duration-700 group-hover:border-gold-light/90" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-center md:p-8">
              <p className="text-[11px] uppercase tracking-[0.3em] text-gold-light/85">
                0{i + 1} · {counts[c.name] ?? 0} styles
              </p>
              <h3 className="gold-foil-light mt-2 font-display text-4xl md:text-5xl">{c.title}</h3>
              <p className="mt-1 font-script text-2xl text-ivory/90">{c.blurb}</p>
            </div>
          </Link>
        ))}
        <div className="hidden w-[10vw] shrink-0 md:block" />
      </div>
      <div className="absolute bottom-8 left-10 right-10 hidden h-px bg-gold-light/20 md:block">
        <div className="col-progress h-px origin-left scale-x-0 bg-gold-light" />
      </div>
    </section>
  );
}
