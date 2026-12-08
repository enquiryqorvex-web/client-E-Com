"use client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/store";
import { updateOrderStatus } from "../../actions";

const LABEL: Record<OrderStatus, string> = { placed: "Placed", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

export default function StatusSelect({ orderNo, status }: { orderNo: string; status: OrderStatus }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label={`Status for ${orderNo}`}
        defaultValue={status}
        disabled={pending || status === "cancelled"}
        onChange={(e) => {
          const next = e.target.value as OrderStatus;
          if (next === "cancelled" && !confirm(`Cancel order ${orderNo}? Its items go back into stock.`)) {
            e.target.value = status;
            return;
          }
          setError("");
          start(async () => {
            const r = await updateOrderStatus(orderNo, next);
            if (!r.ok) setError(r.error);
          });
        }}
        className="rounded-md border border-line bg-white px-2.5 py-1.5 text-sm text-ink outline-none focus:border-gold disabled:opacity-60"
      >
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
      </select>
      {pending && <Loader2 size={14} className="animate-spin text-gold" />}
      {error && <span className="text-xs text-magenta">{error}</span>}
    </div>
  );
}
