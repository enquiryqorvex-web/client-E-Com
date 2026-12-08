import Image from "next/image";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { STORE } from "@/lib/store";

const cols = [
  { h: "Shop", l: [["All collection", "/shop"], ["Salwar sets", "/shop?c=Salwar"], ["Kurtis", "/shop?c=Kurtis"], ["Lehengas", "/shop?c=Dresses"], ["Festive", "/shop?c=Festive"]] },
  { h: "In Store", l: [["Leggings & Dupattas", "/#visit"], ["Innerwears", "/#visit"], ["Steam Ironing", "/#steam"]] },
  { h: "Contact", l: [[STORE.phoneDisplay, `tel:${STORE.phoneTel}`], ["WhatsApp", `https://wa.me/${STORE.whatsapp}`]] },
];

export default function Footer() {
  return (
    <footer className="bg-maroon text-ivory">
      <div className="toran !opacity-80" />
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pb-10 pt-16 md:grid-cols-12 md:px-10">
        <div className="md:col-span-6">
          <Image src="/brand/logo-full.png" alt="NM Collections" width={220} height={176} className="h-auto w-44" />
          <p className="mt-2 font-script text-3xl text-gold-light">{STORE.tagline}</p>
          <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-ivory/60">Fashion | Boutique | Ladies Wear</p>
        </div>
        {cols.map((c) => (
          <div key={c.h} className="md:col-span-2">
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-light">{c.h}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {c.l.map(([t, h]) => (
                <li key={t}>
                  <Link href={h} className="text-ivory/75 transition hover:text-gold-light">{t}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* owner portal entry, at the very end of the landing page */}
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 border-t border-gold-light/15 px-5 py-8 sm:flex-row md:px-10">
        <p className="text-sm text-ivory/65">Store owner? Manage orders, products and stock.</p>
        <Link href="/owner/login"
          className="group flex items-center gap-3 rounded-full border border-gold-light/70 bg-gold-light/10 px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-light transition hover:bg-gold-light hover:text-maroon">
          <LockKeyhole size={14} strokeWidth={1.8} /> Owner Portal Login
        </Link>
      </div>
      <div className="overflow-hidden border-t border-gold-light/15">
        <p className="select-none whitespace-nowrap text-center font-display text-[14vw] font-semibold leading-none text-gold-light/[0.08]">NM COLLECTIONS</p>
      </div>
      <div className="mx-auto flex max-w-[1440px] justify-between px-5 py-6 text-[10px] uppercase tracking-[0.25em] text-ivory/45 md:px-10">
        <span>© 2026 NM Collections</span>
        <span>Made with ♡ in India</span>
      </div>
    </footer>
  );
}
