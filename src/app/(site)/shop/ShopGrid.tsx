"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProductCard from "@/components/ProductCard";
import type { Category, Product } from "@/lib/products";

const cats: ("All" | Category)[] = ["All", "Salwar", "Kurtis", "Dresses", "Festive"];
const sorts = { featured: "Featured", low: "Price: Low to High", high: "Price: High to Low" } as const;

export default function ShopGrid({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const initial = (cats as string[]).includes(params.get("c") ?? "") ? (params.get("c") as Category) : "All";
  const [cat, setCat] = useState<"All" | Category>(initial);
  const [sort, setSort] = useState<keyof typeof sorts>("featured");

  const list = useMemo(() => {
    const l = products.filter((p) => cat === "All" || p.category === cat);
    if (sort === "low") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [products, cat, sort]);

  return (
    <>
      <div className="sticky top-[72px] z-30 -mx-5 mt-12 flex flex-wrap items-center justify-between gap-4 bg-ivory/85 px-5 py-4 backdrop-blur-xl hairline-b md:top-[84px] md:-mx-10 md:px-10">
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className="relative rounded-full px-5 py-2 text-[11px] uppercase tracking-[0.2em]">
              {cat === c && <motion.span layoutId="pill" className="bg-gold absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 350, damping: 30 }} />}
              <span className={`relative transition-colors ${cat === c ? "font-semibold text-ivory" : "text-ink/70 hover:text-gold"}`}>{c === "Dresses" ? "Lehengas" : c}</span>
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)}
          className="border-b border-line bg-ivory py-1 text-gold-2 text-[11px] uppercase tracking-[0.2em] outline-none">
          {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <p className="mt-6 text-xs text-ink/45">{list.length} styles</p>
      <motion.div layout className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div layout key={p.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <ProductCard p={p} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
