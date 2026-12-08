"use client";
import { Suspense, useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

gsap.registerPlugin(ScrollTrigger);

let lenisRef: Lenis | null = null;
export const getLenis = () => lenisRef;

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    lenisRef = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef = null;
    };
  }, []);

  // the pathname watcher sits in its own Suspense boundary so dynamic routes (e.g. /order/[no]) can still prerender a shell
  return (
    <>
      <Suspense fallback={null}><ScrollReset /></Suspense>
      {children}
    </>
  );
}

/** Back to the top and re-measure scroll animations on every route change. */
function ScrollReset() {
  const pathname = usePathname();
  useEffect(() => {
    lenisRef?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    const id = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(id);
  }, [pathname]);
  return null;
}
