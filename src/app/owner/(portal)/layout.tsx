import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOwnerSession, getSession } from "@/lib/orders";
import OwnerShell from "./OwnerShell";

/** Every page under here is owner-only. Actions re-check on their own. */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-ink/50">Loading portal…</div>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  const owner = await getOwnerSession();
  if (!owner) redirect((await getSession()) ? "/owner/login?denied=1" : "/owner/login");
  return <OwnerShell email={owner.user.email}>{children}</OwnerShell>;
}
