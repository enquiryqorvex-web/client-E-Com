import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import OwnerLoginForm from "./OwnerLoginForm";

export default function OwnerLogin() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#3d0c22_0%,#5a1432_55%,#3d0c22_100%)] px-5 py-16">
      <div className="jaali pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <Image src="/brand/logo-nav.png" alt="NM Collections" width={260} height={232} priority className="h-24 w-auto drop-shadow-[0_0_14px_rgba(242,212,138,.35)]" />
          <p className="mt-4 text-[11px] uppercase tracking-[0.4em] text-gold-light/80">Owner Portal</p>
        </div>
        <div className="mt-8 border border-gold-light/40 bg-ivory p-8 shadow-2xl md:p-10">
          <h1 className="gold-foil font-display text-2xl">Sign in</h1>
          <p className="mt-2 text-sm text-ink/60">Manage orders, products and stock.</p>
          <div className="mt-7"><Suspense fallback={<div className="h-64" />}><OwnerLoginForm /></Suspense></div>
        </div>
        <Link href="/" className="mt-6 block text-center text-[10px] uppercase tracking-[0.3em] text-gold-light/70 hover:text-gold-light">← Back to the store</Link>
      </div>
    </main>
  );
}
