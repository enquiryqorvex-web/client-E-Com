import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { isOwnerEmail } from "@/lib/auth";
import { getOrdersForUser, getSession } from "@/lib/orders";
import { inr } from "@/lib/products";
import { fmtDate, paymentLabel, StatusPill } from "@/components/OrderBits";
import { AccountSignIn, SignOutButton } from "./AccountClient";

export const metadata = { title: "My account — NM Collections" };

export default function AccountPage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 pb-28 pt-32 md:pt-40">
      <Suspense fallback={<p className="py-24 text-center text-ink/50">Loading…</p>}>
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  const session = await getSession();
  if (!session) {
    return (
      <>
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">My account</p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl"><span className="gold-foil">Welcome</span> <span className="font-script normal-case text-magenta-2">back</span></h1>
          <p className="mt-3 text-ink/60">Sign in to see your orders, or create an account in a few seconds.</p>
        </div>
        <AccountSignIn />
      </>
    );
  }
  const orders = await getOrdersForUser(session.user.id);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6 pb-8 hairline-b">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">My account</p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl"><span className="gold-foil">Hello,</span> <span className="font-script normal-case text-magenta-2">{session.user.name.split(" ")[0]}</span></h1>
          <p className="mt-2 text-sm text-ink/55">{session.user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {isOwnerEmail(session.user.email) && (
            <Link href="/owner" className="bg-gold rounded-full px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-ivory">Owner portal</Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <h2 className="mt-12 font-display text-2xl text-maroon">My orders</h2>
      {orders.length === 0 ? (
        <div className="mt-8 border border-dashed border-gold/40 p-12 text-center">
          <p className="font-script text-4xl text-gold">No orders yet</p>
          <Link href="/shop" className="mt-4 inline-block text-[11px] uppercase tracking-[0.25em] text-ink/70 underline underline-offset-8">Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/order/${o.orderNo}`} className="group flex flex-wrap items-center gap-5 border border-line bg-ivory/70 p-5 transition hover:border-gold">
                <div className="flex -space-x-4">
                  {o.items.slice(0, 3).map((i) => (
                    <div key={i.id + i.size} className="relative h-16 w-12 overflow-hidden border-2 border-ivory bg-shell">
                      <Image src={i.image} alt={i.name} fill sizes="48px" className="object-cover" />
                    </div>
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-maroon">{o.orderNo}</p>
                  <p className="text-xs text-ink/50">{fmtDate(o.createdAt)} · {o.items.reduce((a, i) => a + i.qty, 0)} item(s) · {paymentLabel(o)}</p>
                </div>
                <StatusPill status={o.status} />
                <p className="w-24 text-right font-display text-lg text-maroon">{inr(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
