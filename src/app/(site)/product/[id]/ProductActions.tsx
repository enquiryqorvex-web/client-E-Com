"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useCart } from "@/lib/cart";
import { inr, SIZES, type Product } from "@/lib/products";
import { waLink } from "@/lib/store";

export default function ProductActions({ p }: { p: Product }) {
  const { name, price } = p;
  const add = useCart((s) => s.add);
  const left = (s: string) => p.stock?.[s] ?? 0;
  const [size, setSize] = useState(() => (["M", ...SIZES].find((s) => left(s) > 0) ?? "M"));
  const soldOut = SIZES.every((s) => left(s) <= 0);
  const [liked, setLiked] = useState(false);

  return (
    <div className="mt-10">
      <p className="text-[11px] uppercase tracking-[0.25em] text-gold-2">Size</p>
      <div className="mt-4 flex gap-2">
        {SIZES.map((s) => (
          <button key={s} onClick={() => setSize(s)} disabled={left(s) <= 0} title={left(s) <= 0 ? "Out of stock" : undefined}
            className={`relative h-12 flex-1 border text-sm transition-colors disabled:cursor-not-allowed disabled:text-ink/25 disabled:line-through ${size === s ? "border-gold font-semibold text-ivory" : "border-line text-ink/80 hover:border-gold"}`}>
            {size === s && <motion.span layoutId="size" className="bg-gold absolute inset-0" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative">{s}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 h-4 text-xs text-magenta-2">
        {soldOut ? "Sold out — message us on WhatsApp to request a restock" : left(size) > 0 && left(size) <= 3 ? `Only ${left(size)} left in ${size}` : ""}
      </p>
      <div className="mt-3 flex gap-3">
        <button onClick={() => add(p, size)} disabled={soldOut || left(size) <= 0}
          className="bg-gold group relative flex-1 overflow-hidden py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory disabled:opacity-50">
          <span className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-500 group-hover:scale-x-100" />
          <span className="relative">{soldOut ? "Sold out" : "Add to bag"}</span>
        </button>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setLiked((v) => !v)} aria-label="Wishlist"
          className="flex w-14 items-center justify-center border border-line text-gold">
          <Heart size={18} strokeWidth={1.25} className={liked ? "fill-magenta-2 text-magenta-2" : ""} />
        </motion.button>
      </div>
      <a href={waLink(`Hi NM Collections! I'm interested in "${name}" (${inr(price)}), size ${size}. Is it available?`)}
        target="_blank" rel="noopener noreferrer"
        className="mt-3 flex w-full items-center justify-center gap-2 border border-[#25D366]/60 py-4 text-[11px] uppercase tracking-[0.3em] text-[#128c4a] transition hover:bg-[#25D366] hover:text-white">
        Order on WhatsApp
      </a>
    </div>
  );
}
