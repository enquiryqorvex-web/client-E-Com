import Image from "next/image";
import { Check } from "lucide-react";
import type { Order } from "@/lib/orders";
import { inr } from "@/lib/products";

const STEPS = ["placed", "confirmed", "shipped", "delivered"] as const;
const LABEL: Record<string, string> = { placed: "Placed", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(iso));

export function paymentLabel(o: Pick<Order, "paymentMethod" | "paymentStatus">) {
  if (o.paymentMethod === "cod") return "Cash on Delivery";
  if (o.paymentStatus === "paid") return "Paid online";
  if (o.paymentStatus === "failed") return "Payment not completed";
  return "Awaiting payment";
}

export function StatusPill({ status }: { status: string }) {
  const tone: Record<string, string> = {
    placed: "bg-gold-light/50 text-gold-2", confirmed: "bg-[#e3eefc] text-[#1d4f91]", shipped: "bg-[#efe3fb] text-[#6a2c91]",
    delivered: "bg-[#ddf3e4] text-[#16733f]", cancelled: "bg-blush text-magenta",
  };
  return <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${tone[status] ?? "bg-shell text-ink/60"}`}>{LABEL[status] ?? status}</span>;
}

export function Timeline({ status }: { status: string }) {
  if (status === "cancelled") return <StatusPill status="cancelled" />;
  const at = STEPS.indexOf(status as (typeof STEPS)[number]);
  return (
    <ol className="flex items-center">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-2">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs ${i <= at ? "bg-gold border-gold text-ivory" : "border-line text-ink/35"}`}>
              {i <= at ? <Check size={14} /> : i + 1}
            </span>
            <span className={`text-[10px] uppercase tracking-[0.2em] ${i <= at ? "text-maroon" : "text-ink/40"}`}>{LABEL[s]}</span>
          </div>
          {i < STEPS.length - 1 && <span className={`mx-2 mb-6 h-px flex-1 ${i < at ? "bg-gold" : "bg-line"}`} />}
        </li>
      ))}
    </ol>
  );
}

export function OrderItems({ order }: { order: Order }) {
  return (
    <div className="divide-y divide-line">
      {order.items.map((i) => (
        <div key={i.id + i.size} className="flex gap-4 py-4">
          <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-shell">
            <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />
          </div>
          <div className="flex flex-1 justify-between gap-3">
            <div>
              <p className="font-serif text-lg leading-tight">{i.name}</p>
              <p className="text-xs text-ink/50">Size {i.size} · {i.color} · Qty {i.qty}</p>
            </div>
            <p className="text-sm text-gold-2">{inr(i.price * i.qty)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
