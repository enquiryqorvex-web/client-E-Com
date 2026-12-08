"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { CatIcon, Divider } from "@/components/Ornaments";

const items = [
  { icon: CatIcon.salwar, t: "Salwar", d: "Cotton, chanderi & festive suit sets with dupattas", href: "/shop?c=Salwar" },
  { icon: CatIcon.kurti, t: "Kurtis & Dresses", d: "Everyday kurtis, anarkalis, lehengas and ethnic sets", href: "/shop?c=Kurtis" },
  { icon: CatIcon.dupatta, t: "Leggings & Dupattas", d: "Colours to match every kurti in your wardrobe", href: "/#visit" },
  { icon: CatIcon.inner, t: "Innerwears", d: "Comfortable everyday essentials, available in store", href: "/#visit" },
];

export default function Offerings() {
  return (
    <section className="bg-[linear-gradient(180deg,var(--ivory),var(--sand))]"><div className="mx-auto max-w-[1440px] px-5 py-28 md:px-10 md:py-36">
      <div className="text-center">
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold">(03) — In Our Boutique</p>
        <h2 className="mt-4 font-display text-4xl md:text-6xl">
          <span className="gold-foil">Everything</span> she needs
        </h2>
        <Divider className="mx-auto mt-6 max-w-sm" />
      </div>
      <div className="mt-16 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <motion.div key={it.t} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }}
            transition={{ delay: i * 0.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <Link href={it.href} className="group relative flex h-full flex-col items-center bg-[#fbf1ea] px-8 py-14 text-center transition-colors duration-500 hover:bg-blush/60">
              <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-700 group-hover:scale-x-100" />
              <span className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/50 text-gold transition-all duration-700 group-hover:rotate-[360deg] group-hover:bg-gold group-hover:text-ivory">
                {it.icon}
              </span>
              <h3 className="mt-7 font-display text-xl tracking-wider text-gold-2">{it.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/55">{it.d}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div></section>
  );
}
