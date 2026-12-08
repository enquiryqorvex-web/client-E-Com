"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import AuthPanel from "@/components/AuthPanel";
import { authClient } from "@/lib/auth-client";

export function AccountSignIn() {
  const router = useRouter();
  return (
    <div className="mx-auto mt-12 max-w-md border border-gold/40 bg-ivory/80 p-7 md:p-9">
      <AuthPanel onDone={() => router.refresh()} />
    </div>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button onClick={async () => { await authClient.signOut(); router.refresh(); }}
      className="flex items-center gap-2 rounded-full border border-maroon/25 px-5 py-2.5 text-[10px] uppercase tracking-[0.25em] text-maroon transition hover:bg-maroon hover:text-ivory">
      <LogOut size={12} /> Sign out
    </button>
  );
}
