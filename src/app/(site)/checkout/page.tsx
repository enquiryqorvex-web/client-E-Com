import CheckoutClient from "./CheckoutClient";
import { razorpayKeys } from "@/lib/orders";

export const metadata = { title: "Checkout — NM Collections" };

export default function CheckoutPage() {
  return (
    <main className="mx-auto min-h-screen max-w-[1280px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Secure checkout</p>
      <h1 className="mt-3 font-display text-4xl leading-none md:text-6xl">
        <span className="gold-foil">Almost</span> <span className="font-script normal-case text-magenta-2">yours</span>
      </h1>
      <CheckoutClient razorpay={!!razorpayKeys()} />
    </main>
  );
}
