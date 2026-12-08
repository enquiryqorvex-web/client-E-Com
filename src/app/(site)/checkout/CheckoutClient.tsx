"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Banknote, CheckCircle2, CreditCard, Loader2, Lock, LogOut, Minus, Plus, ShieldCheck, Smartphone, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cartTotal, useCart } from "@/lib/cart";
import { inr } from "@/lib/products";
import { FREE_SHIPPING_ABOVE, shippingFor, STORE } from "@/lib/store";
import AuthPanel, { Field, inputCls } from "@/components/AuthPanel";
import { cancelPendingPayment, confirmDemoPayment, placeOrder, verifyRazorpayPayment, type CheckoutInput } from "./actions";

type Form = Partial<Record<"name" | "phone" | "email" | "address" | "city" | "state" | "pincode", string>>;
type DemoPay = { orderNo: string; amount: number };

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayFailure = { error?: { description?: string; reason?: string } };
type RazorpayCtor = new (o: Record<string, unknown>) => { open: () => void; on: (event: "payment.failed", cb: (r: RazorpayFailure) => void) => void };

function loadRazorpay() {
  return new Promise<RazorpayCtor | null>((resolve) => {
    const w = window as Window & { Razorpay?: RazorpayCtor };
    if (w.Razorpay) return resolve(w.Razorpay);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(w.Razorpay ?? null);
    s.onerror = () => resolve(null);
    document.body.appendChild(s);
  });
}

export default function CheckoutClient({ razorpay }: { razorpay: boolean }) {
  const router = useRouter();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const { items, setQty, remove, clear } = useCart();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as ({ name: string; email: string; phone?: string | null } | undefined);

  const [form, setForm] = useState<Form>({});
  const [method, setMethod] = useState<"online" | "cod">("online");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [resume, setResume] = useState(false);
  const [demo, setDemo] = useState<DemoPay | null>(null);

  const val = (k: keyof Form, fallback = "") => form[k] ?? fallback;
  const fields = {
    name: val("name", user?.name ?? ""),
    phone: val("phone", user?.phone ?? ""),
    email: val("email", user?.email ?? ""),
    address: val("address"),
    city: val("city"),
    state: val("state", "Tamil Nadu"),
    pincode: val("pincode"),
  };
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const subtotal = cartTotal(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const done = (orderNo: string) => {
    clear();
    router.push(`/order/${orderNo}?placed=1`);
  };

  async function submit(signedIn = !!session) {
    setError("");
    if (!signedIn) {
      // the sign-in tab appears at payment; the order continues as soon as they are in
      setResume(true);
      setAuthOpen(true);
      return;
    }
    setBusy(true);
    const input: CheckoutInput = { ...fields, method, items: items.map(({ id, size, qty }) => ({ id, size, qty })) };
    const res = await placeOrder(input);
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
      if (res.needsLogin) setAuthOpen(true);
      return;
    }
    if (res.mode === "cod") return done(res.orderNo);
    if (res.mode === "demo") {
      setBusy(false);
      setDemo({ orderNo: res.orderNo, amount: res.amount });
      return;
    }
    const Razorpay = await loadRazorpay();
    if (!Razorpay) {
      await cancelPendingPayment(res.orderNo);
      setBusy(false);
      setError("Couldn't load the payment window. Check your connection or choose Cash on Delivery.");
      return;
    }
    const rzp = new Razorpay({
      key: res.keyId,
      order_id: res.razorpayOrderId,
      amount: res.amount * 100,
      currency: "INR",
      name: STORE.name,
      description: `Order ${res.orderNo}`,
      prefill: { name: fields.name, email: fields.email, contact: `+91${fields.phone.replace(/\D/g, "").slice(-10)}` },
      theme: { color: "#4a1028" },
      handler: async (r: RazorpayResponse) => {
        const v = await verifyRazorpayPayment({ orderNo: res.orderNo, ...r });
        if (v.ok) done(res.orderNo);
        else {
          setBusy(false);
          setError(v.error);
        }
      },
      modal: {
        ondismiss: async () => {
          await cancelPendingPayment(res.orderNo);
          setBusy(false);
          setError("Payment was cancelled. Your bag is still here — try again whenever you're ready.");
        },
      },
    });
    // a failed attempt keeps the Razorpay window open so they can retry; closing it releases the stock (ondismiss)
    rzp.on("payment.failed", (r) => {
      setError(`Payment failed: ${r.error?.description ?? "please try another method"}. You can retry in the payment window or choose Cash on Delivery.`);
    });
    rzp.open();
  }

  if (!mounted) return <div className="mt-16 h-[60vh]" />;

  if (items.length === 0 && !demo) {
    return (
      <div className="mt-20 flex flex-col items-center gap-5 text-center">
        <p className="font-script text-6xl text-gold">Your bag is empty</p>
        <p className="text-ink/60">Add a few favourites and come back to check out.</p>
        <Link href="/shop" className="bg-gold mt-4 rounded-full px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory">Shop the collection</Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <form id="checkout-form" className="space-y-8 lg:col-span-7" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          {/* account */}
          <section className="border border-line bg-ivory/70 p-6 md:p-8">
            <h2 className="flex items-center gap-3 font-display text-lg tracking-wider text-maroon"><Step n={1} /> Account</h2>
            <div className="mt-4 text-sm">
              {isPending ? (
                <p className="text-ink/50">Checking your account…</p>
              ) : user ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-ink/75">Signed in as <span className="font-semibold text-maroon">{user.email}</span></p>
                  <button type="button" onClick={() => authClient.signOut()} className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-ink/50 hover:text-magenta">
                    <LogOut size={12} /> Sign out
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-ink/65">You&apos;ll sign in or create an account when you place the order.</p>
                  <button type="button" onClick={() => { setResume(false); setAuthOpen(true); }} className="text-[11px] uppercase tracking-[0.25em] text-gold-2 underline underline-offset-4">Sign in now</button>
                </div>
              )}
            </div>
          </section>

          {/* address */}
          <section className="border border-line bg-ivory/70 p-6 md:p-8">
            <h2 className="flex items-center gap-3 font-display text-lg tracking-wider text-maroon"><Step n={2} /> Delivery details</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Field label="Full name"><input required value={fields.name} onChange={set("name")} autoComplete="name" className={inputCls} /></Field>
              <Field label="Mobile number"><input required value={fields.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" className={inputCls} /></Field>
              <div className="md:col-span-2"><Field label="Email"><input required type="email" value={fields.email} onChange={set("email")} autoComplete="email" className={inputCls} /></Field></div>
              <div className="md:col-span-2">
                <Field label="Address"><textarea required rows={3} value={fields.address} onChange={set("address")} autoComplete="street-address" placeholder="House no, street, area, landmark" className={`${inputCls} resize-none`} /></Field>
              </div>
              <Field label="City"><input required value={fields.city} onChange={set("city")} autoComplete="address-level2" className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="State"><input required value={fields.state} onChange={set("state")} autoComplete="address-level1" className={inputCls} /></Field>
                <Field label="Pincode"><input required value={fields.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} autoComplete="postal-code" className={inputCls} /></Field>
              </div>
            </div>
          </section>

          {/* payment */}
          <section className="border border-line bg-ivory/70 p-6 md:p-8">
            <h2 className="flex items-center gap-3 font-display text-lg tracking-wider text-maroon"><Step n={3} /> Payment</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <PayOption active={method === "online"} onClick={() => setMethod("online")} icon={<CreditCard size={20} strokeWidth={1.4} />}
                title="Pay online" sub={razorpay ? "UPI · Cards · Netbanking via Razorpay" : "UPI · Cards · Netbanking"} badge={razorpay ? undefined : "Demo mode"} />
              <PayOption active={method === "cod"} onClick={() => setMethod("cod")} icon={<Banknote size={20} strokeWidth={1.4} />}
                title="Cash on Delivery" sub="Pay in cash or UPI when it arrives" />
            </div>
            {!razorpay && method === "online" && (
              <p className="mt-4 text-xs leading-relaxed text-ink/55">
                This is a demo store: online payment opens a simulated payment screen, and no money is charged.
              </p>
            )}
          </section>

          {error && <p role="alert" className="border-l-2 border-magenta bg-blush/70 px-4 py-3 text-sm text-magenta">{error}</p>}

          <button disabled={busy}
            className="bg-gold group relative flex w-full items-center justify-center gap-3 overflow-hidden py-5 text-xs font-semibold uppercase tracking-[0.3em] text-ivory shadow-[0_16px_40px_-18px_rgba(138,98,25,.8)] disabled:opacity-70 lg:hidden">
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-maroon transition-transform duration-500 group-hover:scale-y-100" />
            <span className="relative flex items-center gap-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={14} />}
              {method === "cod" ? `Place order · ${inr(total)}` : `Pay ${inr(total)}`}
            </span>
          </button>
        </form>

        {/* summary */}
        <aside className="lg:col-span-5">
          <div className="border border-gold/40 bg-sand/80 p-6 md:p-8 lg:sticky lg:top-32">
            <h2 className="font-display text-lg tracking-wider text-maroon">Order summary</h2>
            <div data-lenis-prevent className="mt-5 max-h-[340px] divide-y divide-line overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={i.id + i.size} className="flex gap-4 py-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-shell">
                    <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="font-serif text-lg leading-tight">{i.name}</p>
                      <button type="button" onClick={() => remove(i.id, i.size)} aria-label={`Remove ${i.name}`} className="text-ink/35 hover:text-magenta"><X size={14} /></button>
                    </div>
                    <p className="text-xs text-ink/50">Size {i.size} · {i.color}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-3 border border-line px-2 py-0.5">
                        <button type="button" onClick={() => setQty(i.id, i.size, i.qty - 1)} aria-label="Decrease"><Minus size={11} /></button>
                        <span className="w-4 text-center text-sm">{i.qty}</span>
                        <button type="button" onClick={() => setQty(i.id, i.size, i.qty + 1)} aria-label="Increase"><Plus size={11} /></button>
                      </div>
                      <p className="text-sm text-gold-2">{inr(i.price * i.qty)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <dl className="mt-4 space-y-2 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-ink/65">Subtotal</dt><dd>{inr(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/65">Delivery</dt><dd>{shipping === 0 ? <span className="text-[#128c4a]">Free</span> : inr(shipping)}</dd></div>
              {shipping > 0 && <p className="text-[11px] text-ink/45">Free delivery on orders above {inr(FREE_SHIPPING_ABOVE)}</p>}
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="font-display tracking-wider text-maroon">Total</dt>
                <dd className="font-display text-2xl text-maroon">{inr(total)}</dd>
              </div>
            </dl>
            <button type="submit" form="checkout-form" disabled={busy}
              className="bg-gold group relative mt-6 hidden w-full items-center justify-center gap-3 overflow-hidden py-5 text-xs font-semibold uppercase tracking-[0.3em] text-ivory shadow-[0_16px_40px_-18px_rgba(138,98,25,.8)] disabled:opacity-70 lg:flex">
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-maroon transition-transform duration-500 group-hover:scale-y-100" />
              <span className="relative flex items-center gap-3">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={14} />}
                {method === "cod" ? `Place order · ${inr(total)}` : `Pay ${inr(total)}`}
              </span>
            </button>
            <p className="mt-4 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ink/45">
              <ShieldCheck size={13} className="text-gold" /> Secure checkout · Prices confirmed at order
            </p>
          </div>
        </aside>
      </div>

      {/* sign-in tab at payment */}
      <Sheet open={authOpen} onClose={() => setAuthOpen(false)} title="Sign in to continue" sub="Sign in or create an account to place your order and track it later.">
        <AuthPanel onDone={() => { setAuthOpen(false); if (resume) submit(true); }} />
      </Sheet>

      <DemoGateway pay={demo}
        onPaid={async (orderNo) => {
          const r = await confirmDemoPayment(orderNo);
          if (r.ok) done(orderNo);
          else { setDemo(null); setError(r.error); }
        }}
        onCancel={async (orderNo) => {
          await cancelPendingPayment(orderNo);
          setDemo(null);
          setError("Payment was cancelled. Your bag is still here — try again whenever you're ready.");
        }} />
    </>
  );
}

function Step({ n }: { n: number }) {
  return <span className="bg-gold flex h-7 w-7 items-center justify-center rounded-full font-sans text-xs text-ivory">{n}</span>;
}

function PayOption({ active, onClick, icon, title, sub, badge }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string; badge?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`relative flex items-start gap-4 border p-5 text-left transition ${active ? "border-gold bg-ivory shadow-[0_10px_30px_-18px_rgba(138,98,25,.8)]" : "border-line hover:border-gold/60"}`}>
      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-gold" : "border-ink/25"}`}>
        {active && <motion.span layoutId="pay-dot" className="bg-gold h-2.5 w-2.5 rounded-full" />}
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-2 font-semibold text-maroon">{icon} {title}</span>
        <span className="mt-1 block text-xs text-ink/55">{sub}</span>
      </span>
      {badge && <span className="absolute right-3 top-3 rounded-full bg-blush px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-magenta">{badge}</span>}
    </button>
  );
}

export function Sheet({ open, onClose, title, sub, children }: { open: boolean; onClose: () => void; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] flex items-end justify-center bg-maroon/40 backdrop-blur-sm md:items-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal aria-label={title} data-lenis-prevent onClick={(e) => e.stopPropagation()}
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto border-t-2 border-gold bg-ivory p-7 shadow-2xl md:border-2 md:p-9">
            <div className="jaali pointer-events-none absolute inset-0 opacity-40" />
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 text-ink/40 hover:text-maroon"><X size={18} /></button>
            <div className="relative">
              <h3 className="gold-foil font-display text-2xl">{title}</h3>
              {sub && <p className="mt-2 text-sm text-ink/60">{sub}</p>}
              <div className="mt-7">{children}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Stand-in for the payment gateway while no Razorpay keys are configured. Clearly labelled; charges nothing. */
function DemoGateway({ pay, onPaid, onCancel }: { pay: DemoPay | null; onPaid: (orderNo: string) => Promise<void>; onCancel: (orderNo: string) => Promise<void> }) {
  const [tab, setTab] = useState<"upi" | "card">("upi");
  const [stage, setStage] = useState<"idle" | "paying" | "done">("idle");

  return (
    <AnimatePresence onExitComplete={() => setStage("idle")}>
      {pay && (
        <motion.div className="fixed inset-0 z-[96] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-modal aria-label="Demo payment" initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.94, opacity: 0 }}
            className="w-full max-w-sm overflow-hidden bg-white shadow-2xl">
            <div className="bg-[linear-gradient(90deg,#3d0c22,#5a1432)] px-6 py-5 text-ivory">
              <div className="flex items-center justify-between">
                <p className="font-display tracking-wider">{STORE.name}</p>
                <span className="rounded-full bg-gold-light px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-maroon">Demo · no charge</span>
              </div>
              <p className="mt-1 text-xs text-ivory/60">Order {pay.orderNo}</p>
              <p className="mt-3 font-display text-3xl">{inr(pay.amount)}</p>
            </div>
            {stage === "done" ? (
              <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}>
                  <CheckCircle2 size={56} className="text-[#128c4a]" strokeWidth={1.5} />
                </motion.div>
                <p className="font-semibold text-ink">Payment successful</p>
              </div>
            ) : (
              <div className="px-6 py-6">
                <div className="grid grid-cols-2 border border-ink/10 text-xs">
                  {([["upi", "UPI", <Smartphone key="u" size={14} />], ["card", "Card", <CreditCard key="c" size={14} />]] as const).map(([k, l, ic]) => (
                    <button key={k} onClick={() => setTab(k)} className={`flex items-center justify-center gap-2 py-2.5 ${tab === k ? "bg-maroon text-ivory" : "text-ink/60"}`}>{ic}{l}</button>
                  ))}
                </div>
                <div className="mt-5 space-y-3 text-sm">
                  {tab === "upi" ? (
                    <input defaultValue="success@razorpay" className="w-full border border-ink/15 px-3 py-2.5 text-ink/70" aria-label="UPI ID" />
                  ) : (
                    <>
                      <input defaultValue="4111 1111 1111 1111" className="w-full border border-ink/15 px-3 py-2.5 text-ink/70" aria-label="Card number" />
                      <div className="grid grid-cols-2 gap-3">
                        <input defaultValue="12/30" className="border border-ink/15 px-3 py-2.5 text-ink/70" aria-label="Expiry" />
                        <input defaultValue="123" className="border border-ink/15 px-3 py-2.5 text-ink/70" aria-label="CVV" />
                      </div>
                    </>
                  )}
                </div>
                <button disabled={stage === "paying"}
                  onClick={async () => {
                    setStage("paying");
                    await new Promise((r) => setTimeout(r, 1400));
                    setStage("done");
                    await new Promise((r) => setTimeout(r, 900));
                    await onPaid(pay.orderNo);
                  }}
                  className="mt-6 flex w-full items-center justify-center gap-2 bg-[#128c4a] py-3.5 text-sm font-semibold text-white disabled:opacity-70">
                  {stage === "paying" ? <><Loader2 size={16} className="animate-spin" /> Processing…</> : <>Pay {inr(pay.amount)}</>}
                </button>
                <button disabled={stage === "paying"} onClick={() => onCancel(pay.orderNo)} className="mt-3 w-full py-2 text-xs text-ink/50 hover:text-magenta">Cancel payment</button>
                <p className="mt-3 text-center text-[10px] text-ink/40">Simulated gateway for the demo. Add Razorpay keys to take real payments.</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
