"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Mandala } from "@/components/Ornaments";
import { categories } from "@/lib/products";
import type { Pointer } from "@/components/three/LotusScene";

const LotusScene = dynamic(() => import("@/components/three/LotusScene"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const arch = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);
  const bloom = useRef(0);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const [slide, setSlide] = useState(0);

  // auto-advancing arch slideshow
  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % categories.length), 3800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.set(".hero-char", { yPercent: 115 });
      gsap.set(".hero-fade", { opacity: 0, y: 30 });
      gsap.set(".hero-arch-clip", { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(".hero-arch-line", { opacity: 0, scale: 0.92 });
      gsap.set(".hero-mandala", { opacity: 0, scale: 0.7 });

      // Resolve targets against this section explicitly: the intro is triggered from the
      // preloader's GSAP callback, where bare selector strings would be scoped to the preloader.
      const q = gsap.utils.selector(root);
      const intro = () =>
        gsap
          .timeline()
          .to(q(".hero-arch-clip"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0)
          .to(bloom, { current: 1, duration: 3.2, ease: "power2.out" }, 0.2)
          .to(q(".hero-arch-line"), { opacity: 1, scale: 1, stagger: 0.15, duration: 1.4, ease: "expo.out" }, 0.5)
          .to(q(".hero-mandala"), { opacity: 1, scale: 1, duration: 2, ease: "expo.out" }, 0.3)
          .to(q(".hero-char"), { yPercent: 0, stagger: 0.04, duration: 1.2, ease: "expo.out" }, 0.2)
          .to(q(".hero-fade"), { opacity: 1, y: 0, stagger: 0.08, duration: 1, ease: "power3.out" }, 0.6);
      if ((window as Window & { __nmLoaded?: boolean }).__nmLoaded) intro();
      else window.addEventListener("nm:loaded", intro, { once: true });

      ScrollTrigger.create({
        trigger: root.current, start: "top top", end: "bottom top", scrub: true,
        onUpdate: (s) => { scroll.current = s.progress; },
      });
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero-copy", { yPercent: -35, opacity: 0, ease: "none", scrollTrigger: st });
      gsap.to(".hero-arch-wrap", { yPercent: -12, scale: 0.9, ease: "none", scrollTrigger: st });
      gsap.to(".hero-mandala-spin", { rotate: 120, ease: "none", scrollTrigger: st });

      // mouse: parallax tilt on the arch + camera drift in 3D
      const rx = gsap.quickTo(".hero-arch-wrap", "rotationY", { duration: 0.8, ease: "power3" });
      const ry = gsap.quickTo(".hero-arch-wrap", "rotationX", { duration: 0.8, ease: "power3" });
      const onMove = (e: MouseEvent) => {
        const x = (e.clientX / window.innerWidth) * 2 - 1, y = -((e.clientY / window.innerHeight) * 2 - 1);
        pointer.current = { x, y };
        rx(x * 6);
        ry(y * 5);
      };
      window.addEventListener("mousemove", onMove);
      return () => window.removeEventListener("mousemove", onMove);
    }, root);
    return () => ctx.revert();
  }, []);

  const split = (s: string, cls: string) =>
    s.split("").map((c, i) => (
      <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
        <span className={`hero-char inline-block ${cls}`}>{c === " " ? " " : c}</span>
      </span>
    ));

  const cat = categories[slide];

  return (
    <section ref={root} className="relative h-[100svh] min-h-[720px] w-full overflow-hidden bg-ivory">
      {/* soft blush glow + lattice */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_70%,#f1c3cf_0%,rgba(246,233,223,0)_55%),radial-gradient(ellipse_at_10%_10%,#efd9ca_0%,rgba(246,233,223,0)_45%)]" />
      <div className="jaali absolute inset-0 opacity-70" />

      <div className="relative mx-auto flex h-full max-w-[1440px] items-center px-5 pt-20 md:px-10">
        {/* Copy */}
        <div className="hero-copy relative z-10 w-full md:w-[54%]">
          <p className="hero-fade flex items-center gap-3 text-[11px] uppercase tracking-[0.4em] text-gold-2">
            <span className="h-px w-10 bg-gold" /> Fashion · Boutique · Ladies Wear
          </p>
          <h1 className="mt-6 font-display leading-[0.88] text-maroon">
            <span className="block text-[25vw] font-semibold md:text-[11.5vw]">{split("NM", "gold-shine")}</span>
            <span className="block text-[8vw] tracking-[0.2em] md:text-[3.6vw]">{split("COLLECTIONS", "")}</span>
          </h1>
          <p className="hero-fade mt-4 font-script text-4xl text-magenta-2 md:text-6xl">Elegance is our Tradition</p>
          <p className="hero-fade mt-6 max-w-md text-sm leading-relaxed text-ink/70 md:text-base">
            Salwar sets, kurtis &amp; dresses, leggings &amp; dupattas and innerwear — handpicked for every woman, every celebration, every day.
          </p>
          <div className="hero-fade mt-9 flex flex-wrap items-center gap-4">
            <Link href="/shop" className="bg-gold group relative overflow-hidden rounded-full px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory shadow-[0_14px_40px_-14px_rgba(138,98,25,.7)]">
              <span className="absolute inset-0 translate-y-full rounded-full bg-maroon transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
              <span className="relative flex items-center gap-3">Shop Collection <ArrowRight size={14} /></span>
            </Link>
            <a href="#collections" className="group flex items-center gap-3 rounded-full border border-maroon/25 px-7 py-4 text-[11px] uppercase tracking-[0.3em] text-maroon transition hover:border-maroon hover:bg-maroon hover:text-ivory">
              Explore
            </a>
          </div>
          <div className="hero-fade mt-12 hidden items-center gap-8 text-[10px] uppercase tracking-[0.3em] text-ink/50 md:flex">
            {categories.map((c, i) => (
              <button key={c.name} onClick={() => setSlide(i)}
                className={`relative pb-2 transition-colors ${i === slide ? "text-maroon" : "hover:text-maroon"}`}>
                {c.title}
                <span className={`absolute bottom-0 left-0 h-px bg-gold transition-all duration-700 ${i === slide ? "w-full" : "w-0"}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Arch slideshow */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] items-center justify-center md:flex [perspective:1200px]">
          {/* wine temple-arch panel behind the photo */}
          <div className="hero-mandala absolute bottom-0 h-[88%] w-[86%] overflow-hidden rounded-t-full border border-gold/60 bg-royal shadow-[0_40px_90px_-30px_rgba(74,16,40,.7)]">
            <div className="jaali absolute inset-0 opacity-60" />
            <div className="hero-mandala-spin absolute left-1/2 top-[38%] h-[min(52vw,760px)] w-[min(52vw,760px)] -translate-x-1/2 -translate-y-1/2">
              <Mandala className="animate-spin-slow h-full w-full text-gold-light/25" />
            </div>
            <div className="absolute inset-3 rounded-t-full border border-gold-light/25" />
          </div>
          <div className="hero-arch-wrap relative" style={{ transformStyle: "preserve-3d" }}>
            <div className="hero-arch-line absolute -inset-5 rounded-t-full border border-gold-light/60" />
            <div className="hero-arch-line absolute -inset-10 rounded-t-full border border-dashed border-gold-light/35" />
            <div ref={arch} className="hero-arch-clip relative h-[min(64vh,620px)] w-[min(27vw,400px)] overflow-hidden rounded-t-full bg-shell shadow-[0_40px_80px_-30px_rgba(74,16,40,.45)]">
              <AnimatePresence initial={false}>
                <motion.div key={slide} className="absolute inset-0"
                  initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} exit={{ opacity: 1, transition: { duration: 1.3 } }}
                  transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}>
                  <motion.div className="absolute inset-0" initial={{ scale: 1.25 }} animate={{ scale: 1.05 }} transition={{ duration: 4.5, ease: "easeOut" }}>
                    <Image src={cat.image} alt={cat.title} fill priority sizes="(max-width:768px) 0px, 30vw" className="object-cover object-top" />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-3 z-10 rounded-t-full border border-ivory/60" />
            </div>
            {/* vertical caption */}
            <div className="hero-arch-line absolute -right-[6.5rem] top-1/2 flex -translate-y-1/2 rotate-90 items-center gap-3 whitespace-nowrap text-[10px] uppercase tracking-[0.35em] text-ivory">
              <span className="text-gold-light">0{slide + 1} / 0{categories.length}</span>
              <span className="h-px w-8 bg-gold-light" />
              <AnimatePresence mode="wait">
                <motion.span key={cat.title} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.4 }}>
                  {cat.title}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* 3D lotus + floating petals, layered above the arch */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <LotusScene scroll={scroll} bloom={bloom} anchor={arch} pointer={pointer} />
      </div>

      {/* scroll cue */}
      <div className="hero-fade absolute bottom-8 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-3 text-[9px] uppercase tracking-[0.4em] text-ink/50 md:flex">
        Scroll
        <span className="relative h-10 w-px bg-gold/20"><span className="animate-cue absolute inset-0 bg-gold" /></span>
      </div>
      <div className="toran absolute inset-x-0 bottom-0" />
    </section>
  );
}
