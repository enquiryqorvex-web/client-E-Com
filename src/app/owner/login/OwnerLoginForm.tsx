"use client";
import { useRouter, useSearchParams } from "next/navigation";
import AuthPanel from "@/components/AuthPanel";
import { authClient } from "@/lib/auth-client";

export default function OwnerLoginForm() {
  const router = useRouter();
  const denied = useSearchParams().get("denied") === "1";
  // the portal layout checks the account is an owner and sends anyone else back here
  return (
    <>
      {denied && (
        <p role="alert" className="mb-5 border-l-2 border-magenta bg-blush/60 px-3 py-2 text-sm text-magenta">
          That account isn&apos;t an owner account. Sign in with the owner email.{" "}
          <button onClick={() => authClient.signOut()} className="underline">Sign out</button>
        </p>
      )}
      <AuthPanel signUp={false} onDone={() => { router.push("/owner"); router.refresh(); }} />
    </>
  );
}
