import Link from "next/link";
import { Suspense } from "react";
import { getAllOrders, releaseStalePending } from "@/lib/orders";
import { inr } from "@/lib/products";
import { ORDER_STATUSES } from "@/lib/store";
import { fmtDate, paymentLabel } from "@/components/OrderBits";
import { Card, Loading, PageHead } from "../ui";
import StatusSelect from "./StatusSelect";

export default function OrdersPage({ searchParams }: PageProps<"/owner/orders">) {
  return (
    <>
      <PageHead title="Orders" sub="Every order placed on the website. Update the status as you pack and ship." />
      <Suspense fallback={<Loading />}><Orders searchParams={searchParams} /></Suspense>
    </>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/owner/orders">, "searchParams">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && (ORDER_STATUSES as readonly string[]).includes(sp.status) ? sp.status : "all";
  await releaseStalePending();
  const orders = await getAllOrders({ status });
  // online orders still waiting for payment are not ready to pack: hide them from "All" (they show under "Placed")
  const list = status === "all" ? orders.filter((o) => o.paymentStatus !== "pending") : orders;

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        {["all", ...ORDER_STATUSES].map((s) => (
          <Link key={s} href={s === "all" ? "/owner/orders" : `/owner/orders?status=${s}`}
            className={`rounded-full px-4 py-1.5 text-xs capitalize transition ${status === s ? "bg-maroon text-ivory" : "border border-line bg-white text-ink/70 hover:border-gold"}`}>
            {s}
          </Link>
        ))}
      </div>
      <Card className="overflow-hidden">
        {list.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-ink/50">No orders here yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-sand/70 text-[10px] uppercase tracking-[0.2em] text-ink/55">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Items</th>
                  <th className="px-3 py-3 font-medium">Payment</th>
                  <th className="px-3 py-3 text-right font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((o) => (
                  <tr key={o.id} className="align-top transition hover:bg-sand/40">
                    <td className="px-5 py-4">
                      <Link href={`/owner/orders/${o.orderNo}`} className="font-semibold text-maroon hover:underline">{o.orderNo}</Link>
                      <p className="text-xs text-ink/45">{fmtDate(o.createdAt)}</p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-medium">{o.customerName}</p>
                      <a href={`tel:${o.phone}`} className="text-xs text-ink/55 hover:text-gold-2">{o.phone}</a>
                      <p className="text-xs text-ink/45">{o.city} {o.pincode}</p>
                    </td>
                    <td className="max-w-[240px] px-3 py-4 text-xs text-ink/70">
                      {o.items.map((i) => <p key={i.id + i.size} className="truncate">{i.qty} × {i.name} ({i.size})</p>)}
                    </td>
                    <td className="px-3 py-4 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${o.paymentStatus === "paid" ? "bg-[#ddf3e4] text-[#16733f]" : o.paymentStatus === "cod" ? "bg-gold-light/50 text-gold-2" : "bg-blush text-magenta"}`}>
                        {paymentLabel(o)}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-right font-semibold">{inr(o.total)}</td>
                    <td className="px-5 py-4"><StatusSelect key={o.status} orderNo={o.orderNo} status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
