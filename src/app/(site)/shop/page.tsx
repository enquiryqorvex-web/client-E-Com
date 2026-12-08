import { Suspense } from "react";
import ShopGrid from "./ShopGrid";
import { getProducts } from "@/lib/catalog";

export const metadata = { title: "Shop — NM Collections" };

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-5 pb-32 pt-32 md:px-10 md:pt-40">
      <p className="text-[11px] uppercase tracking-[0.3em] text-gold">The Boutique</p>
      <h1 className="mt-4 font-display text-5xl leading-none md:text-8xl">
        <span className="gold-foil">Our</span> <span className="font-script normal-case text-magenta-2">collection</span>
      </h1>
      <Suspense fallback={<div className="mt-16 h-96" />}>
        <ShopGrid products={products} />
      </Suspense>
    </main>
  );
}
