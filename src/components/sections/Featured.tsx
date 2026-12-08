import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";

export default async function Featured() {
  const picks = (await getProducts()).slice(0, 8);
  return (
    <section className="bg-sand"><div className="mx-auto max-w-[1440px] px-5 pb-28 pt-24 md:px-10 md:pb-40 md:pt-32">
      <div className="mb-14 flex flex-col justify-between gap-6 pb-8 hairline-b md:flex-row md:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">(04) — New Arrivals</p>
          <h2 className="mt-4 font-display text-4xl md:text-6xl">
            Fresh in <span className="font-script normal-case text-magenta-2">store</span>
          </h2>
        </div>
        <Link href="/shop" className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-gold-2">
          View full collection
          <span className="h-px w-10 bg-gold transition-all duration-500 group-hover:w-20" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
        {picks.map((p, i) => (
          <div key={p.id} className={i % 4 === 1 || i % 4 === 3 ? "md:mt-16" : ""}>
            <ProductCard p={p} index={i} />
          </div>
        ))}
      </div>
    </div></section>
  );
}
