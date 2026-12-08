import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, IndianRupee, Package, ShoppingBag, Clock } from "lucide-react";
import { getPool } from "@/lib/db";
import { getAllOrders, releaseStalePending } from "@/lib/orders";
import { getAllProductsUncached } from "@/lib/catalog";
import { inr, SIZES, totalStock } from "@/lib/products";
import { fmtDate, paymentLabel, StatusPill } from "@/components/OrderBits";
import { Card, Loading, PageHead } from "./ui";

export default function Dashboard() {
  return (
    <>
      <PageHead title="Dashboard" sub="Today at NM Collections" />
      <Suspense fallback={<Loading />}><Stats /></Suspense>
    </>
  );
}

const TODAY = `created_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;
const COUNTS = `status <> 'cancelled' AND payment_status IN ('paid','cod')`;

async function Stats() {
  const pool = getPool();
  await releaseStalePending();
  const [{ rows: [t] }, { rows: [all] }, orders, products] = await Promise.all([
    pool.query<{ n: number; revenue: number }>(`SELECT count(*)::int AS n, COALESCE(sum(total),0)::int AS revenue FROM orders WHERE ${TODAY} AND ${COUNTS}`),
    pool.query<{ n: number; revenue: number; pending: number }>(
      `SELECT count(*) FILTER (WHERE ${COUNTS})::int AS n, COALESCE(sum(total) FILTER (WHERE ${COUNTS}),0)::int AS revenue,
              count(*) FILTER (WHERE status = 'placed' AND payment_status IN ('paid','cod'))::int AS pending FROM orders`
    ),
    getAllOrders(),
    getAllProductsUncached(),
  ]);
  const low = products
    .filter((p) => p.active)
    .map((p) => ({ p, out: SIZES.filter((s) => (p.stock?.[s] ?? 0) === 0), total: totalStock(p) }))
    .filter((x) => x.total <= 5 || x.out.length >= 3)
    .sort((a, b) => a.total - b.total)
    .slice(0, 6);

  const tiles = [
    { label: "Orders today", value: String(t.n), icon: ShoppingBag },
    { label: "Sales today", value: inr(t.revenue), icon: IndianRupee },
    { label: "To be confirmed", value: String(all.pending), icon: Clock, href: "/owner/orders?status=placed" },
    { label: "Products live", value: String(products.filter((p) => p.active).length), icon: Package, href: "/owner/products" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, href }) => {
          const body = (
            <Card className="h-full p-5 transition hover:border-gold">
              <div className="flex items-center justify-between text-ink/50">
                <span className="text-[10px] uppercase tracking-[0.22em]">{label}</span>
                <Icon size={16} className="text-gold" />
              </div>
              <p className="mt-3 font-display text-3xl text-maroon">{value}</p>
            </Card>
          );
          return href ? <Link key={label} href={href}>{body}</Link> : <div key={label}>{body}</div>;
        })}
      </div>
      <p className="-mt-4 text-xs text-ink/45">All time: {all.n} orders · {inr(all.revenue)} in sales (cancelled and unpaid orders excluded)</p>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold text-maroon">Recent orders</h2>
            <Link href="/owner/orders" className="text-xs text-gold-2 hover:underline">View all</Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink/50">No orders yet. They&apos;ll appear here as soon as a customer checks out.</p>
          ) : (
            <ul className="divide-y divide-line">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <Link href={`/owner/orders/${o.orderNo}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-sand/60">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-maroon">{o.orderNo} <span className="font-normal text-ink/50">· {o.customerName}</span></p>
                      <p className="text-xs text-ink/45">{fmtDate(o.createdAt)} · {paymentLabel(o)}</p>
                    </div>
                    <StatusPill status={o.status} />
                    <span className="w-20 text-right text-sm font-semibold">{inr(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <AlertTriangle size={16} className="text-magenta" />
            <h2 className="font-semibold text-maroon">Low stock</h2>
          </div>
          {low.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink/50">Everything is well stocked.</p>
          ) : (
            <ul className="divide-y divide-line">
              {low.map(({ p, out, total }) => (
                <li key={p.id}>
                  <Link href={`/owner/products/${p.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-sand/60">
                    <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded bg-shell">
                      <Image src={p.image} alt={p.name} fill sizes="36px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-ink/45">{out.length ? `Out in ${out.join(", ")}` : "Running low"}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${total === 0 ? "bg-blush text-magenta" : "bg-gold-light/50 text-gold-2"}`}>{total} left</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
