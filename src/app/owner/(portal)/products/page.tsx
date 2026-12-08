import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Pencil, Plus } from "lucide-react";
import { getAllProductsUncached } from "@/lib/catalog";
import { categoryLabel, inr, SIZES, totalStock } from "@/lib/products";
import { Card, Loading, PageHead } from "../ui";
import { ActiveToggle, StockCell } from "./StockCell";

export default function ProductsPage() {
  return (
    <>
      <PageHead title="Products & Stock" sub="Changes show on the website straight away. Edit stock right in the table."
        action={<Link href="/owner/products/new" className="bg-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-ivory"><Plus size={14} /> Add product</Link>} />
      <Suspense fallback={<Loading />}><Products /></Suspense>
    </>
  );
}

async function Products() {
  const products = await getAllProductsUncached();
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-sand/70 text-[10px] uppercase tracking-[0.2em] text-ink/55">
            <tr>
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-3 py-3 font-medium">Price</th>
              {SIZES.map((s) => <th key={s} className="px-1 py-3 text-center font-medium">{s}</th>)}
              <th className="px-3 py-3 text-center font-medium">Total</th>
              <th className="px-3 py-3 text-center font-medium">On site</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => {
              const total = totalStock(p);
              return (
                <tr key={p.id} className={`transition hover:bg-sand/40 ${p.active ? "" : "opacity-60"}`}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded bg-shell">
                        <Image src={p.image} alt={p.name} fill sizes="44px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <Link href={`/owner/products/${p.id}`} className="font-medium hover:text-maroon">{p.name}</Link>
                        <p className="text-xs text-ink/45">{categoryLabel(p.category)} · {p.color}{p.tag ? ` · ${p.tag}` : ""}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold">{inr(p.price)}</p>
                    {p.mrp && <p className="text-xs text-ink/40 line-through">{inr(p.mrp)}</p>}
                  </td>
                  {SIZES.map((s) => <td key={s} className="px-1 py-3 text-center"><StockCell id={p.id} size={s} qty={p.stock?.[s] ?? 0} /></td>)}
                  <td className={`px-3 py-3 text-center font-semibold ${total === 0 ? "text-magenta" : total <= 5 ? "text-gold-2" : ""}`}>{total}</td>
                  <td className="px-3 py-3 text-center"><ActiveToggle id={p.id} active={!!p.active} /></td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/owner/products/${p.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs hover:border-gold"><Pencil size={12} /> Edit</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
