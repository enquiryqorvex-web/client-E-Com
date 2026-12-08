import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { Divider } from "@/components/Ornaments";
import ProductActions from "./ProductActions";
import { categoryLabel, inr } from "@/lib/products";
import { getProduct, getProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;
  const p = await getProduct(id);
  return { title: p ? `${p.name} — NM Collections` : "NM Collections" };
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) notFound();
  const products = await getProducts();
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const more = related.length >= 2 ? related : products.filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <nav className="mb-8 text-[11px] uppercase tracking-[0.25em] text-ink/45">
        <Link href="/" className="hover:text-gold">Home</Link> / <Link href={`/shop?c=${p.category}`} className="hover:text-gold">{categoryLabel(p.category)}</Link> /{" "}
        <span className="text-gold-2">{p.name}</span>
      </nav>
      <div className="grid gap-10 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7">
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] border border-line bg-shell md:aspect-[4/5]">
            <Image src={p.image.replace("w=900", "w=1600")} alt={p.name} fill priority sizes="(max-width:768px) 100vw, 58vw" className="object-cover object-top" />
            <div className="pointer-events-none absolute inset-3 rounded-t-[999px] border border-gold/40" />
          </div>
        </div>
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            {p.tag && <p className="text-[11px] uppercase tracking-[0.3em] text-magenta-2">{p.tag}</p>}
            <h1 className="gold-foil mt-3 font-display text-4xl leading-tight md:text-5xl">{p.name}</h1>
            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-2xl text-gold-2">{inr(p.price)}</p>
              {p.mrp && <p className="text-ink/35 line-through">{inr(p.mrp)}</p>}
              {p.mrp && <p className="text-xs uppercase tracking-[0.2em] text-magenta-2">{Math.round((1 - p.price / p.mrp) * 100)}% off</p>}
            </div>
            <p className="mt-1 text-xs text-ink/45">Inclusive of all taxes · Colour: {p.color}</p>
            <Divider className="mt-8 max-w-[14rem]" />
            <p className="mt-8 leading-relaxed text-ink/75">{p.description}</p>
            <ProductActions p={p} />
            <div className="mt-10 divide-y divide-line border-y border-line text-sm">
              {[
                ["Fabric & care", "Gentle hand wash or dry clean. Wash dark colours separately. Iron on low heat — or try our steam ironing service!"],
                ["How to order", "Add to bag and check out — pay online or choose Cash on Delivery. Prefer to chat? Tap “Order on WhatsApp” or call us."],
              ].map(([h, d]) => (
                <details key={h} className="group py-4">
                  <summary className="flex cursor-pointer list-none justify-between text-[11px] uppercase tracking-[0.25em] text-gold-2">
                    {h}
                    <span className="transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-ink/65">{d}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="mt-32">
        <h2 className="mb-10 font-display text-3xl md:text-5xl">
          You may also <span className="font-script normal-case text-magenta-2">love</span>
        </h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
          {more.map((r, i) => (
            <ProductCard key={r.id} p={r} index={i} />
          ))}
        </div>
      </section>
    </main>
  );
}
