"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react";
import { CATEGORIES, categoryLabel, inr, SIZES, type Category, type Product } from "@/lib/products";
import { saveProduct } from "../../actions";

const input = "w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";

function L({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-ink/70">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-ink/45">{hint}</span>}
    </label>
  );
}

/** Shrinks a photo in the browser to a ~900px JPEG so it uploads fast and loads fast on the site. */
function compress(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / img.width);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => reject(new Error("Couldn't read that image."));
    img.src = URL.createObjectURL(file);
  });
}

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [image, setImage] = useState(product?.image ?? "");
  const [price, setPrice] = useState(product?.price ? String(product.price) : "");
  const [mrp, setMrp] = useState(product?.mrp ? String(product.mrp) : "");
  const [stock, setStock] = useState<Record<string, string>>(() =>
    Object.fromEntries(SIZES.map((s) => [s, String(product?.stock?.[s] ?? 0)]))
  );
  const total = SIZES.reduce((a, s) => a + (Number(stock[s]) || 0), 0);
  const validImage = /^https:\/\/\S+$/i.test(image) || image.startsWith("data:image/");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError("");
    start(async () => {
      const r = await saveProduct({
        id: product?.id,
        name: String(f.get("name")),
        description: String(f.get("description")),
        category: String(f.get("category")) as Category,
        color: String(f.get("color")),
        tag: String(f.get("tag")),
        price: Number(price),
        mrp: mrp ? Number(mrp) : null,
        image,
        stock: Object.fromEntries(SIZES.map((s) => [s, Number(stock[s]) || 0])),
        active: f.get("active") === "on",
      });
      if (!r.ok) setError(r.error);
      else router.push("/owner/products");
    });
  }

  return (
    <form onSubmit={submit}>
      <Link href="/owner/products" className="mb-6 inline-flex items-center gap-2 text-xs text-ink/55 hover:text-maroon"><ArrowLeft size={14} /> All products</Link>
      <h1 className="mb-8 font-display text-3xl text-maroon md:text-4xl">{product ? "Edit product" : "Add product"}</h1>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <section className="space-y-4 rounded-lg border border-line bg-white/80 p-6">
            <L label="Product name"><input name="name" required minLength={3} defaultValue={product?.name} className={input} placeholder="e.g. Rose Pink Cotton Kurti" /></L>
            <L label="Description" hint="Fabric, work, occasion — what a customer would want to know.">
              <textarea name="description" rows={4} defaultValue={product?.description} className={`${input} resize-y`} />
            </L>
            <div className="grid gap-4 sm:grid-cols-3">
              <L label="Category">
                <select name="category" defaultValue={product?.category ?? "Salwar"} className={input}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
                </select>
              </L>
              <L label="Colour"><input name="color" defaultValue={product?.color} className={input} placeholder="e.g. Rose" /></L>
              <L label="Badge" hint="Optional: New, Bestseller…"><input name="tag" defaultValue={product?.tag} maxLength={24} className={input} /></L>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-white/80 p-6">
            <h2 className="text-sm font-semibold text-maroon">Price</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <L label="Selling price (₹)"><input required type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} className={input} /></L>
              <L label="MRP (₹)" hint="Optional. Shows a strike-through price and % off."><input type="number" min={1} value={mrp} onChange={(e) => setMrp(e.target.value)} className={input} /></L>
            </div>
            {Number(mrp) > Number(price) && Number(price) > 0 && (
              <p className="mt-3 text-xs text-[#16733f]">Customers see {inr(Number(price))} — {Math.round((1 - Number(price) / Number(mrp)) * 100)}% off {inr(Number(mrp))}</p>
            )}
          </section>

          <section className="rounded-lg border border-line bg-white/80 p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-maroon">Stock by size</h2>
              <span className="text-xs text-ink/50">{total} pieces in total</span>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-3">
              {SIZES.map((s) => (
                <label key={s} className="text-center">
                  <span className="mb-1.5 block text-xs font-semibold text-ink/60">{s}</span>
                  <input type="number" min={0} max={9999} value={stock[s]} onChange={(e) => setStock((v) => ({ ...v, [s]: e.target.value }))}
                    className={`${input} px-1 text-center`} />
                </label>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-ink/45">Sizes with 0 are shown as unavailable. Stock goes down automatically when an order is placed.</p>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-lg border border-line bg-white/80 p-6">
            <h2 className="text-sm font-semibold text-maroon">Photo</h2>
            <button type="button" onClick={() => fileRef.current?.click()}
              className="group relative mt-4 flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-line bg-sand/50 transition hover:border-gold">
              {validImage ? (
                <Image src={image} alt="Product photo" fill sizes="320px" className="object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-2 text-sm text-ink/50"><ImagePlus size={28} className="text-gold" /> Upload a photo</span>
              )}
              {validImage && <span className="absolute inset-x-0 bottom-0 bg-black/50 py-2 text-xs text-white opacity-0 transition group-hover:opacity-100">Change photo</span>}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try { setImage(await compress(file)); } catch (err) { setError((err as Error).message); }
              }} />
            <div className="mt-4">
              <L label="…or paste an image link" hint="Must start with https://">
                <input value={image.startsWith("data:") ? "" : image} onChange={(e) => setImage(e.target.value.trim())} placeholder={image.startsWith("data:") ? "Uploaded photo in use" : "https://…"} className={input} />
              </L>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-white/80 p-6">
            <label className="flex items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold text-maroon">Show on website</span>
                <span className="text-[11px] text-ink/45">Turn off to hide it without deleting.</span>
              </span>
              <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-5 w-5 accent-[#8f6a1e]" />
            </label>
          </section>

          {error && <p role="alert" className="rounded-md border-l-2 border-magenta bg-blush/70 px-4 py-3 text-sm text-magenta">{error}</p>}
          <button disabled={pending} className="bg-gold flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.25em] text-ivory disabled:opacity-60">
            {pending && <Loader2 size={14} className="animate-spin" />}
            {product ? "Save changes" : "Add product"}
          </button>
          {product && (
            <Link href={`/product/${product.id}`} target="_blank" className="block text-center text-xs text-gold-2 hover:underline">View on website ↗</Link>
          )}
        </div>
      </div>
    </form>
  );
}
