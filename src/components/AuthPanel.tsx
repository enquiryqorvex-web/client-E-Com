"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Mode = "signin" | "signup";

export const inputCls =
  "w-full border border-line bg-ivory/70 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-gold focus:bg-ivory focus:ring-2 focus:ring-gold/20";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] uppercase tracking-[0.25em] text-gold-2">{label}</span>
      {children}
    </label>
  );
}

/** Sign in / create account tabs. Calls onDone after a successful sign-in or sign-up. */
export default function AuthPanel({ onDone, signUp = true, initial = "signin" }: { onDone?: () => void; signUp?: boolean; initial?: Mode }) {
  const [mode, setMode] = useState<Mode>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setBusy(true);
    setError("");
    const res =
      mode === "signin"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: String(f.get("name") ?? "").trim(), phone: String(f.get("phone") ?? "").trim() });
    setBusy(false);
    if (res.error) {
      setError(res.error.message ?? "Something went wrong. Please try again.");
      return;
    }
    onDone?.();
  }

  return (
    <div>
      {signUp && (
        <div className="relative mb-7 grid grid-cols-2 border border-line p-1 text-[11px] uppercase tracking-[0.25em]">
          {(["signin", "signup"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setError(""); }}
              className={`relative py-2.5 transition-colors ${mode === m ? "text-ivory" : "text-ink/60 hover:text-maroon"}`}>
              {mode === m && <motion.span layoutId="auth-tab" className="bg-gold absolute inset-0" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{m === "signin" ? "Sign in" : "Create account"}</span>
            </button>
          ))}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <>
            <Field label="Full name"><input name="name" required minLength={2} autoComplete="name" className={inputCls} placeholder="Your name" /></Field>
            <Field label="Mobile number"><input name="phone" required inputMode="tel" pattern="[0-9+\s\-]{10,14}" autoComplete="tel" className={inputCls} placeholder="10-digit mobile" /></Field>
          </>
        )}
        <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" /></Field>
        <Field label="Password">
          <div className="relative">
            <input name="password" type={show ? "text" : "password"} required minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"} className={`${inputCls} pr-11`} placeholder="At least 6 characters" />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-gold">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>
        {error && <p role="alert" className="border-l-2 border-magenta bg-blush/60 px-3 py-2 text-sm text-magenta">{error}</p>}
        <button disabled={busy}
          className="bg-gold flex w-full items-center justify-center gap-2 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory transition hover:brightness-110 disabled:opacity-60">
          {busy && <Loader2 size={14} className="animate-spin" />}
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
