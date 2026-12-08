"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/products";
import { cartTotal } from "@/lib/cart";
import { FREE_SHIPPING_ABOVE, waLink } from "@/lib/store";

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const lines = items.map((i) => ({ ...i, p: i }));
  const subtotal = cartTotal(items);

  const orderText = [
    "Hi NM Collections! I'd like to order:",
    ...lines.map((l, i) => `${i + 1}. ${l.p.name} — Size ${l.size} × ${l.qty} (${inr(l.p.price * l.qty)})`),
    `Total: ${inr(subtotal)}`,
    "Please confirm availability. Thank you!",
  ].join("\n");

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside data-lenis-prevent className="fixed right-0 top-0 z-[90] flex h-full w-full max-w-md flex-col border-l border-line bg-sand"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between px-6 py-5 hairline-b">
              <h2 className="text-gold font-display text-xl tracking-wider">Your Bag <span className="text-ink/50">({lines.length})</span></h2>
              <button onClick={() => setOpen(false)} aria-label="Close bag" className="text-gold"><X strokeWidth={1.25} /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-6">
              {lines.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <p className="font-script text-5xl text-gold">Your bag is empty</p>
                  <Link href="/shop" onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.25em] text-ink/80 underline underline-offset-8">Explore the collection</Link>
                </div>
              )}
              {lines.map((l) => (
                <motion.div layout key={l.id + l.size} className="flex gap-4 py-5 hairline-b">
                  <div className="relative h-28 w-20 shrink-0 overflow-hidden bg-shell">
                    <Image src={l.p.image} alt={l.p.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="font-serif text-lg leading-tight">{l.p.name}</p>
                      <button onClick={() => remove(l.id, l.size)} aria-label="Remove" className="text-ink/40"><X size={14} /></button>
                    </div>
                    <p className="text-xs text-ink/50">Size {l.size} · {l.p.color}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-3 border border-line px-2 py-1">
                        <button onClick={() => setQty(l.id, l.size, l.qty - 1)} aria-label="Decrease"><Minus size={12} /></button>
                        <span className="w-4 text-center text-sm">{l.qty}</span>
                        <button onClick={() => setQty(l.id, l.size, l.qty + 1)} aria-label="Increase"><Plus size={12} /></button>
                      </div>
                      <p className="text-sm text-gold-2">{inr(l.p.price * l.qty)}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {lines.length > 0 && (
              <div className="space-y-4 px-6 py-6 hairline-t">
                <div className="flex justify-between text-sm"><span className="text-ink/70">Subtotal</span><span className="text-gold-2">{inr(subtotal)}</span></div>
                <p className="text-[11px] text-ink/50">{subtotal >= FREE_SHIPPING_ABOVE ? "You get free delivery" : `Add ${inr(FREE_SHIPPING_ABOVE - subtotal)} more for free delivery`}</p>
                <Link href="/checkout" onClick={() => setOpen(false)}
                  className="bg-gold group relative flex w-full items-center justify-center overflow-hidden py-4 text-xs font-semibold uppercase tracking-[0.3em] text-ivory">
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-maroon transition-transform duration-500 group-hover:scale-y-100" />
                  <span className="relative">Checkout</span>
                </Link>
                <a href={waLink(orderText)} target="_blank" rel="noopener noreferrer"
                  className="flex w-full items-center justify-center border border-[#25D366]/60 py-3 text-[10px] uppercase tracking-[0.3em] text-[#128c4a] transition hover:bg-[#25D366] hover:text-white">
                  Or order on WhatsApp
                </a>
                <p className="text-center text-[10px] uppercase tracking-[0.2em] text-ink/40">Pay online or Cash on Delivery</p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
