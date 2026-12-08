export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-maroon md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink/55">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-lg border border-line bg-white/80 shadow-[0_10px_30px_-22px_rgba(74,16,40,.5)] ${className}`}>{children}</div>;
}

export const Loading = () => <p className="py-20 text-center text-sm text-ink/50">Loading…</p>;
