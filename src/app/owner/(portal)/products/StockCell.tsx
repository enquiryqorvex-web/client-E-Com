"use client";
import { useState, useTransition } from "react";
import { setProductActive, setStock } from "../../actions";

/** Inline stock edit: type a number and leave the field to save. */
export function StockCell({ id, size, qty }: { id: string; size: string; qty: number }) {
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  return (
    <input
      type="number" min={0} max={9999} defaultValue={qty} aria-label={`Stock ${size}`}
      onBlur={(e) => {
        const n = Number(e.target.value);
        if (n === qty || !(n >= 0)) return;
        start(async () => {
          const r = await setStock(id, size, n);
          if (r.ok) { setSaved(true); setTimeout(() => setSaved(false), 1200); }
        });
      }}
      className={`w-14 rounded-md border px-1.5 py-1 text-center text-sm outline-none transition focus:border-gold ${pending ? "opacity-50" : ""} ${saved ? "border-[#16733f] bg-[#ddf3e4]" : qty === 0 ? "border-magenta/40 bg-blush/50 text-magenta" : "border-line bg-white"}`}
    />
  );
}

export function ActiveToggle({ id, active }: { id: string; active: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button role="switch" aria-checked={active} aria-label={active ? "Shown on website" : "Hidden from website"} disabled={pending}
      onClick={() => start(async () => { await setProductActive(id, !active); })}
      className={`relative h-6 w-11 rounded-full transition ${active ? "bg-[#16a34a]" : "bg-ink/20"} ${pending ? "opacity-60" : ""}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${active ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
