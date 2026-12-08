"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/products";
import { categoryLabel, inr, SIZES } from "@/lib/products";
import { useCart } from "@/lib/cart";

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const add = useCart((s) => s.add);
  // quick add picks M when available, otherwise the first size in stock
  const quickSize = p.stock ? (["M", ...SIZES].find((s) => (p.stock?.[s] ?? 0) > 0) ?? null) : "M";
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 150, damping: 18 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(my, [0, 1], ["0%", "100%"]);
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(245,217,143,.28), transparent 55%)`);

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const reset = () => { mx.set(0.5); my.set(0.5); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.9, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group [perspective:1000px]"
    >
      <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={reset} style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative aspect-[3/4] overflow-hidden bg-shell">
        <Link href={`/product/${p.id}`} data-cursor="View" className="absolute inset-0">
          <Image src={p.image} alt={p.name} fill sizes="(max-width:768px) 50vw, 25vw"
            className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110" />
        </Link>
        <motion.div style={{ background: glare }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {p.tag && (
          <span className="absolute left-3 top-3 bg-ivory/80 px-2.5 py-1 text-[9px] uppercase tracking-[0.25em] text-gold-2 backdrop-blur border border-line" style={{ transform: "translateZ(40px)" }}>{p.tag}</span>
        )}
        {!quickSize && (
          <span className="absolute right-3 top-3 bg-maroon/85 px-2.5 py-1 text-[9px] uppercase tracking-[0.25em] text-gold-light" style={{ transform: "translateZ(40px)" }}>Sold out</span>
        )}
        {quickSize && <button onClick={() => add(p, quickSize)} aria-label={`Add ${p.name} to bag`}
          style={{ transform: "translateZ(50px)" }}
          className="absolute bottom-3 left-3 right-3 flex translate-y-[130%] items-center justify-center gap-2 bg-ivory/85 py-3 text-[10px] uppercase tracking-[0.25em] text-gold-2 backdrop-blur border border-gold/40 transition-all duration-500 group-hover:translate-y-0 hover:bg-gold hover:text-ivory">
          <Plus size={12} /> Quick Add · {quickSize}
        </button>}
      <div className="pointer-events-none absolute inset-2 border border-gold/0 transition-colors duration-700 group-hover:border-gold/50" />
      </motion.div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <Link href={`/product/${p.id}`} className="font-serif text-xl leading-tight transition-colors hover:text-gold">{p.name}</Link>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-ink/45">{categoryLabel(p.category)} · {p.color}</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-gold-2">{inr(p.price)}</p>
          {p.mrp && <p className="text-xs text-ink/35 line-through">{inr(p.mrp)}</p>}
        </div>
      </div>
    </motion.div>
  );
}
