"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, Wind, ShieldCheck, Sparkles } from "lucide-react";
import { Divider } from "@/components/Ornaments";
import { waLink } from "@/lib/store";

const perks = [
  { icon: Layers, t: "Crisp Clothes" },
  { icon: Wind, t: "Powerful Steam" },
  { icon: ShieldCheck, t: "Gentle on Fabrics" },
  { icon: Sparkles, t: "Clean & Hygienic" },
];

export default function SteamIroning() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%" } })
        .from(".si-word", { yPercent: 110, stagger: 0.12, duration: 1.2, ease: "expo.out" })
        .from(".si-fade", { opacity: 0, y: 30, stagger: 0.1, duration: 0.9 }, "-=0.8")
        .from(".si-perk", { opacity: 0, scale: 0.6, stagger: 0.1, duration: 0.8, ease: "back.out(2)" }, "-=0.6");
      gsap.fromTo(".si-swoosh", { strokeDashoffset: 1600 }, {
        strokeDashoffset: 0, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 80%", end: "bottom 60%", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="steam" ref={root} className="relative overflow-hidden bg-[radial-gradient(ellipse_at_80%_60%,#7a1840_0%,#4a1028_60%)] text-ivory py-28 md:py-40">
      <svg className="pointer-events-none absolute inset-x-0 top-1/2 h-40 w-full -translate-y-1/2 text-gold-light/40" viewBox="0 0 1440 160" preserveAspectRatio="none" fill="none" aria-hidden>
        <path className="si-swoosh" d="M0 120 C 360 20, 720 160, 1080 60 S 1440 40, 1440 40" stroke="currentColor" strokeWidth="2" strokeDasharray="1600" />
      </svg>

      {/* Rising steam */}
      <div className="pointer-events-none absolute bottom-0 right-[14%] h-full w-72" aria-hidden>
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="steam-puff absolute bottom-10 h-24 w-24 rounded-full bg-ivory/50"
            style={{ left: `${(i * 37) % 70}%`, animationDelay: `${i * 0.55}s`, animationDuration: `${3.5 + (i % 3)}s` }} />
        ))}
      </div>

      <div className="relative mx-auto grid max-w-[1440px] gap-14 px-5 md:grid-cols-2 md:px-10">
        <div>
          <p className="si-fade text-[11px] uppercase tracking-[0.45em] text-gold-light">Fresh · Neat · Confident</p>
          <h2 className="mt-5 font-display leading-[0.9]">
            <span className="block overflow-hidden">
              <span className="si-word gold-foil-light block text-7xl font-bold md:text-[9rem]">STEAM</span>
            </span>
            <span className="block overflow-hidden">
              <span className="si-word block text-5xl font-semibold tracking-[0.1em] text-ivory md:text-7xl">IRONING</span>
            </span>
          </h2>
          <p className="si-fade mt-6 text-[11px] uppercase tracking-[0.35em] text-gold-light">Look Good · Feel Good · Everyday</p>
          <Divider className="si-fade mt-8 max-w-xs !text-gold-light" />
          <p className="si-fade mt-8 font-script text-4xl text-gold-light md:text-5xl">Because every outfit matters!</p>
          <a href={waLink("Hi NM Collections! I'd like to book steam ironing.")} target="_blank" rel="noopener noreferrer"
            className="si-fade bg-gold group relative mt-10 inline-flex overflow-hidden rounded-full px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory">
            <span className="absolute inset-0 translate-y-full rounded-full bg-ivory transition-transform duration-500 group-hover:translate-y-0" />
            <span className="relative transition-colors group-hover:text-maroon">Book on WhatsApp</span>
          </a>
        </div>
        <div className="grid grid-cols-2 content-center gap-5">
          {perks.map(({ icon: Icon, t }) => (
            <div key={t} className="si-perk group flex flex-col items-center gap-4 border border-gold-light/20 bg-white/5 px-4 py-10 text-center backdrop-blur-sm transition-colors duration-500 hover:border-gold-light/60">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-magenta to-[#5e0b2f] text-gold-light ring-1 ring-gold-light/50 transition-transform duration-500 group-hover:scale-110">
                <Icon size={24} strokeWidth={1.25} />
              </span>
              <p className="font-display text-sm tracking-[0.15em] text-gold-light">{t}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
