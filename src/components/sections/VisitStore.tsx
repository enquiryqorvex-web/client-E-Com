"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { Phone, MessageCircle } from "lucide-react";
import { Mandala } from "@/components/Ornaments";
import { STORE, waLink } from "@/lib/store";

export default function VisitStore() {
  return (
    <section id="visit" className="bg-rose-silk relative overflow-hidden px-5 py-28 md:px-10 md:py-40">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2">
        <Mandala className="animate-spin-slow h-full w-full text-gold/[0.14]" />
      </div>
      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
          <Image src="/brand/emblem.png" alt="NM Collections" width={180} height={178} className="mx-auto h-auto w-32 md:w-44" />
        </motion.div>
        <p className="mt-8 text-[11px] uppercase tracking-[0.35em] text-gold">Visit · Call · WhatsApp</p>
        <h2 className="mt-4 font-display text-4xl md:text-6xl">
          <span className="gold-foil">Come say</span> <span className="font-script normal-case text-magenta-2">hello</span>
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-ink/65">
          Try on your favourites at our boutique, or message us your pick — we&apos;ll share photos, sizes and availability.
        </p>
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a href={`tel:${STORE.phoneTel}`}
            className="flex items-center gap-3 rounded-full border border-gold/60 px-8 py-4 text-sm tracking-[0.2em] text-gold-2 transition hover:bg-gold hover:text-ivory">
            <Phone size={16} strokeWidth={1.5} /> {STORE.phoneDisplay}
          </a>
          <a href={waLink("Hi NM Collections!")} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-sm font-semibold tracking-[0.15em] text-white transition hover:brightness-110">
            <MessageCircle size={16} strokeWidth={1.5} /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
