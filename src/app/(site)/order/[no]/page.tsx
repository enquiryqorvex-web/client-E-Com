import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { isOwnerEmail } from "@/lib/auth";
import { getOrderByNo, getSession } from "@/lib/orders";
import { inr } from "@/lib/products";
import { fmtDate, OrderItems, paymentLabel, Timeline } from "@/components/OrderBits";
import { Divider } from "@/components/Ornaments";

export const metadata = { title: "Your order — NM Collections" };

export default function OrderPage({ params, searchParams }: PageProps<"/order/[no]">) {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 pb-28 pt-32 md:pt-40">
      <Suspense fallback={<p className="py-24 text-center text-ink/50">Loading your order…</p>}>
        <OrderView params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function OrderView({ params, searchParams }: Pick<PageProps<"/order/[no]">, "params" | "searchParams">) {
  const { no } = await params;
  const placed = (await searchParams).placed === "1";
  const session = await getSession();
  if (!session) redirect("/account");
  const order = await getOrderByNo(no);
  if (!order || (order.userId !== session.user.id && !isOwnerEmail(session.user.email))) notFound();

  return (
    <>
      <div className="text-center">
        {placed && <CheckCircle2 size={54} strokeWidth={1.2} className="mx-auto text-gold" />}
        <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-gold">{placed ? "Thank you" : "Order details"}</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">
          {placed ? <><span className="gold-foil">Order</span> <span className="font-script normal-case text-magenta-2">placed!</span></> : <span className="gold-foil">{order.orderNo}</span>}
        </h1>
        {placed && <p className="mt-4 text-ink/65">Order <span className="font-semibold text-maroon">{order.orderNo}</span> — we&apos;ll call you on {order.phone} to confirm delivery.</p>}
        <p className="mt-1 text-xs text-ink/45">{fmtDate(order.createdAt)}</p>
        <Divider className="mx-auto mt-8 max-w-[14rem]" />
      </div>

      <section className="mt-10 border border-line bg-ivory/70 p-6 md:p-8"><Timeline status={order.status} /></section>

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="border border-line bg-ivory/70 p-6">
          <h2 className="text-[11px] uppercase tracking-[0.25em] text-gold-2">Delivering to</h2>
          <p className="mt-3 font-semibold text-maroon">{order.customerName}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-ink/70">{order.address}{"\n"}{order.city}, {order.state} — {order.pincode}</p>
          <p className="mt-1 text-sm text-ink/70">{order.phone}</p>
        </div>
        <div className="border border-line bg-ivory/70 p-6">
          <h2 className="text-[11px] uppercase tracking-[0.25em] text-gold-2">Payment</h2>
          <p className="mt-3 font-semibold text-maroon">{paymentLabel(order)}</p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Delivery</dt><dd>{order.shipping ? inr(order.shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 font-semibold text-maroon"><dt>Total</dt><dd>{inr(order.total)}</dd></div>
          </dl>
        </div>
      </section>

      <section className="mt-6 border border-line bg-ivory/70 px-6 py-2"><OrderItems order={order} /></section>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/account" className="rounded-full border border-maroon/25 px-7 py-3.5 text-[11px] uppercase tracking-[0.3em] text-maroon transition hover:bg-maroon hover:text-ivory">My orders</Link>
        <Link href="/shop" className="bg-gold rounded-full px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory">Continue shopping</Link>
      </div>
    </>
  );
}
