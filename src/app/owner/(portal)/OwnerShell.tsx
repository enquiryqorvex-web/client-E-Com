"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LayoutDashboard, LogOut, Menu, Package, ShoppingBag, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const nav = [
  { href: "/owner", label: "Dashboard", icon: LayoutDashboard },
  { href: "/owner/orders", label: "Orders", icon: ShoppingBag },
  { href: "/owner/products", label: "Products & Stock", icon: Package },
];

export default function OwnerShell({ email, children }: { email: string; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/owner" ? path === h : path.startsWith(h));

  const side = (
    <div className="flex h-full flex-col">
      <Link href="/owner" className="flex flex-col items-center gap-2 px-6 pb-6 pt-8">
        <Image src="/brand/logo-nav.png" alt="NM Collections" width={260} height={232} className="h-16 w-auto" />
        <span className="text-[10px] uppercase tracking-[0.35em] text-gold-light/75">Owner Portal</span>
      </Link>
      <div className="mx-6 h-px bg-[linear-gradient(90deg,transparent,#f2d48a,transparent)] opacity-60" />
      <nav className="mt-6 flex-1 space-y-1 px-3">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-md px-4 py-3 text-sm transition ${active(href) ? "bg-gold-light text-maroon font-semibold" : "text-ivory/80 hover:bg-white/10 hover:text-ivory"}`}>
            <Icon size={17} strokeWidth={1.6} /> {label}
          </Link>
        ))}
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-md px-4 py-3 text-sm text-ivory/60 transition hover:bg-white/10 hover:text-ivory">
          <ExternalLink size={17} strokeWidth={1.6} /> View store
        </Link>
      </nav>
      <div className="border-t border-white/10 px-6 py-5">
        <p className="truncate text-xs text-ivory/60">{email}</p>
        <button onClick={async () => { await authClient.signOut(); router.push("/owner/login"); router.refresh(); }}
          className="mt-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-gold-light/80 hover:text-gold-light">
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-[linear-gradient(180deg,#3d0c22,#5a1432)] lg:block">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[linear-gradient(180deg,#3d0c22,#5a1432)]">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-4 top-4 text-gold-light"><X size={20} /></button>
            {side}
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-[#3d0c22] px-5 py-3 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="text-gold-light"><Menu size={22} /></button>
          <Image src="/brand/logo-nav.png" alt="NM Collections" width={260} height={232} className="h-9 w-auto" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold-light/75">Owner</span>
        </header>
        <main className="mx-auto max-w-[1200px] px-5 py-8 md:px-10 md:py-10">{children}</main>
      </div>
    </div>
  );
}
