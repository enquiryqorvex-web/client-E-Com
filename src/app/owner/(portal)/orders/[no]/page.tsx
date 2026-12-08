import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { getOrderByNo } from "@/lib/orders";
import { inr } from "@/lib/products";
import { waLink } from "@/lib/store";
import { fmtDate, OrderItems, paymentLabel, Timeline } from "@/components/OrderBits";
import { Card, Loading } from "../../ui";
import StatusSelect from "../StatusSelect";

export default function OwnerOrder({ params }: PageProps<"/owner/orders/[no]">) {
  return <Suspense fallback={<Loading />}><Detail params={params} /></Suspense>;
}

async function Detail({ params }: Pick<PageProps<"/owner/orders/[no]">, "params">) {
  const { no } = await params;
  const o = await getOrderByNo(no);
  if (!o) notFound();
  const wa = waLink(`Hi ${o.customerName}, this is NM Collections about your order ${o.orderNo}.`).replace(/wa\.me\/\d+/, `wa.me/91${o.phone}`);

  return (
    <>
      <Link href="/owner/orders" className="mb-6 inline-flex items-center gap-2 text-xs text-ink/55 hover:text-maroon"><ArrowLeft size={14} /> All orders</Link>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-maroon md:text-4xl">{o.orderNo}</h1>
          <p className="mt-1 text-sm text-ink/55">{fmtDate(o.createdAt)} · {paymentLabel(o)}{o.razorpayPaymentId ? ` · ${o.razorpayPaymentId}` : ""}</p>
        </div>
        <StatusSelect key={o.status} orderNo={o.orderNo} status={o.status} />
      </div>
      <Card className="p-6"><Timeline status={o.status} /></Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="font-semibold text-maroon">Items</h2>
          <OrderItems order={o} />
          <dl className="mt-2 space-y-1 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Delivery</dt><dd>{o.shipping ? inr(o.shipping) : "Free"}</dd></div>
            <div className="flex justify-between text-base font-semibold text-maroon"><dt>Total</dt><dd>{inr(o.total)}</dd></div>
          </dl>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold text-maroon">Customer</h2>
          <p className="mt-3 font-medium">{o.customerName}</p>
          <p className="text-sm text-ink/60">{o.email}</p>
          <p className="mt-3 whitespace-pre-line text-sm text-ink/75">{o.address}{"\n"}{o.city}, {o.state} — {o.pincode}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={`tel:+91${o.phone}`} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs hover:border-gold"><Phone size={13} /> {o.phone}</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white">WhatsApp</a>
          </div>
        </Card>
      </div>
    </>
  );
}
