export const metadata = { title: "Owner Portal — NM Collections", robots: { index: false } };

export default function OwnerRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f7f1e8] text-ink">{children}</div>;
}
