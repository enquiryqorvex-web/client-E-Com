"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { img } from "@/lib/products";

const cols = [
  ["1743229995753-69be4b438204", "1609748340041-f5d61e061ebc", "1605763240000-7e93b172d754"],
  ["1743229995505-d6374996df1c", "1610030469983-98e550d6193c", "1773439878193-be7f99e3bd49"],
  ["1597983073493-88cd35cf93b0", "1743090834072-4f70339bc917", "1610030469668-8e9f641aaf27"],
];

export default function Lookbook() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // A temple-arch window opens up to a full-bleed image while pinned
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".lb-pin", start: "top top", end: "+=140%", pin: true, scrub: 1 } });
      tl.fromTo(".lb-frame", { clipPath: "inset(20% 35% 16% 35% round 999px 999px 0px 0px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "none" })
        .fromTo(".lb-frame img", { scale: 1.5 }, { scale: 1, ease: "none" }, 0)
        .fromTo(".lb-left", { xPercent: 0 }, { xPercent: -120, opacity: 0, ease: "none" }, 0)
        .fromTo(".lb-right", { xPercent: 0 }, { xPercent: 120, opacity: 0, ease: "none" }, 0)
        .fromTo(".lb-caption", { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: "none" }, 0.55);

      gsap.utils.toArray<HTMLElement>(".lb-col").forEach((col, i) => {
        gsap.fromTo(col, { yPercent: i === 1 ? 12 : -4 }, {
          yPercent: i === 1 ? -18 : 8, ease: "none",
          scrollTrigger: { trigger: ".lb-grid", start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="lookbook" ref={root} className="relative">
      <div className="lb-pin relative flex h-screen items-center justify-center overflow-hidden bg-ivory">
        <h2 className="lb-left gold-foil absolute left-5 z-10 font-display text-[15vw] leading-none md:left-10 md:text-[10vw]">Look</h2>
        <h2 className="lb-right absolute right-5 z-10 font-script text-[17vw] leading-none text-magenta-2 md:right-10 md:text-[12vw]">book</h2>
        <div className="lb-frame absolute inset-0 overflow-hidden">
          <Image src={img("1617627143750-d86bc21e42bb", 2000)} alt="NM Collections festive lookbook" fill loading="eager" sizes="100vw"
            className="object-cover object-[50%_30%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ivory via-ivory/50 to-transparent" />
          <div className="lb-caption absolute inset-x-0 bottom-0 p-6 md:p-12">
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-2">(05) — The Festive Edit</p>
            <p className="mt-3 max-w-3xl font-serif text-4xl font-light leading-tight md:text-6xl">
              Silk, zari and colour — <span className="font-script text-gold-2">made for celebrations.</span>
            </p>
          </div>
        </div>
      </div>

      <div className="lb-grid mx-auto grid max-w-[1440px] grid-cols-3 gap-3 overflow-hidden px-3 py-24 md:gap-6 md:px-10 md:py-40">
        {cols.map((c, i) => (
          <div key={i} className="lb-col flex flex-col gap-3 md:gap-6">
            {c.map((id) => (
              <div key={id} className="group relative aspect-[3/4] overflow-hidden bg-shell">
                <Image src={img(id, 800)} alt="NM Collections lookbook" fill sizes="33vw"
                  className="object-cover saturate-[.85] transition duration-700 group-hover:scale-105 group-hover:saturate-100" />
                <div className="pointer-events-none absolute inset-2 border border-gold/0 transition-colors duration-700 group-hover:border-gold/60" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
