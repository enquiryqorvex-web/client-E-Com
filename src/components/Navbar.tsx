"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ShoppingBag, Phone, Menu, X, UserRound } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart";
import { STORE } from "@/lib/store";
import { Mandala } from "@/components/Ornaments";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/#collections", label: "Collections" },
  { href: "/#steam", label: "Steam Ironing" },
  { href: "/#visit", label: "Contact" },
];
const menuLinks = [...links, { href: "/account", label: "My Orders" }];

export default function Navbar() {
  const count = useCart((s) => s.items.reduce((a, i) => a + i.qty, 0));
  const setOpen = useCart((s) => s.setOpen);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 400);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header animate={{ y: hidden && !menu ? "-100%" : "0%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 text-ivory transition-shadow duration-500 ${scrolled ? "shadow-[0_12px_40px_-18px_rgba(74,16,40,.65)]" : ""}`}>
        {/* maroon bar with a soft lattice, gold rules top and bottom */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#3d0c22_0%,#5a1432_50%,#3d0c22_100%)]" />
        <div className="jaali absolute inset-0 opacity-40" />
        <div className="absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,transparent,#f2d48a,transparent)]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,#d4a94e_20%,#f2d48a_50%,#d4a94e_80%,transparent)]" />

        <div className="relative mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 md:h-[84px] md:px-10">
          {/* Logo, top left */}
          <Link href="/" aria-label="NM Collections — home" className="group shrink-0">
            <Image src="/brand/logo-nav.png" alt="NM Collections" width={260} height={232} priority
              className="h-[60px] w-auto drop-shadow-[0_0_10px_rgba(242,212,138,.3)] transition-transform duration-500 group-hover:scale-105 md:h-[72px]" />
          </Link>

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 whitespace-nowrap text-[11px] uppercase tracking-[0.2em] lg:gap-8 lg:tracking-[0.25em] text-ivory/85 md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="group relative py-1 transition-colors hover:text-gold-light">
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-gold-light transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-4">
            <button className="text-gold-light md:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} strokeWidth={1.25} /></button>
            <a href={`tel:${STORE.phoneTel}`}
              className="hidden items-center gap-2 rounded-full border border-gold-light/50 px-4 py-2 text-[11px] tracking-[0.2em] text-gold-light transition hover:bg-gold-light hover:text-maroon lg:flex">
              <Phone size={13} strokeWidth={1.5} /> {STORE.phoneDisplay}
            </a>
            <Link href="/account" aria-label="My account"
              className="flex h-10 w-10 items-center justify-center rounded-full text-gold-light ring-1 ring-gold-light/50 transition hover:bg-gold-light hover:text-maroon">
              <UserRound size={17} strokeWidth={1.5} />
            </Link>
            <button aria-label="Open bag" onClick={() => setOpen(true)}
              className="bg-gold relative flex h-10 w-10 items-center justify-center rounded-full text-ivory ring-1 ring-gold-light/60 transition hover:scale-105">
              <ShoppingBag size={17} strokeWidth={1.5} />
              {mounted && count > 0 && (
                <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-magenta text-[9px] text-ivory ring-1 ring-ivory">{count}</motion.span>
              )}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div initial={{ clipPath: "circle(0% at 8% 4%)" }} animate={{ clipPath: "circle(150% at 8% 4%)" }} exit={{ clipPath: "circle(0% at 8% 4%)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="jaali fixed inset-0 z-[55] flex flex-col overflow-hidden bg-sand px-6 py-6">
            <Mandala className="animate-spin-slow pointer-events-none absolute -bottom-40 -right-40 h-[480px] w-[480px] text-gold/20" />
            <button onClick={() => setMenu(false)} aria-label="Close menu" className="self-start text-gold"><X strokeWidth={1.25} /></button>
            <div className="mt-16 flex flex-col gap-6">
              {menuLinks.map((l, i) => (
                <motion.div key={l.href} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.08 }}>
                  <Link href={l.href} onClick={() => setMenu(false)} className="text-gold font-display text-4xl">{l.label}</Link>
                </motion.div>
              ))}
            </div>
            <a href={`tel:${STORE.phoneTel}`} className="mt-auto flex items-center gap-2 text-sm tracking-[0.2em] text-ink/80"><Phone size={14} /> {STORE.phoneDisplay}</a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
