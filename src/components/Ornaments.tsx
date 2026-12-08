/* Indian-inspired line ornaments, drawn as hairline gold SVG */

export function Mandala({ className = "", rings = 4 }: { className?: string; rings?: number }) {
  const petals = (n: number, r: number, rx: number, ry: number) =>
    Array.from({ length: n }, (_, i) => (
      <ellipse key={i} cx="200" cy={200 - r} rx={rx} ry={ry} transform={`rotate(${(360 / n) * i} 200 200)`} />
    ));
  const dots = (n: number, r: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((Math.PI * 2) / n) * i;
      return <circle key={i} cx={200 + Math.cos(a) * r} cy={200 + Math.sin(a) * r} r="1.8" fill="currentColor" stroke="none" />;
    });
  return (
    <svg viewBox="0 0 400 400" className={className} fill="none" stroke="currentColor" strokeWidth="0.8" aria-hidden>
      <circle cx="200" cy="200" r="196" />
      <circle cx="200" cy="200" r="188" strokeDasharray="2 5" />
      {rings > 3 && petals(32, 160, 9, 26)}
      {rings > 3 && dots(32, 132)}
      <circle cx="200" cy="200" r="124" />
      {rings > 2 && petals(24, 100, 12, 24)}
      {petals(16, 58, 12, 30)}
      <circle cx="200" cy="200" r="70" strokeDasharray="1 4" />
      {petals(8, 26, 8, 20)}
      {dots(16, 84)}
      <circle cx="200" cy="200" r="8" />
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 text-gold ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
      <svg width="46" height="14" viewBox="0 0 46 14" fill="currentColor">
        <circle cx="4" cy="7" r="1.6" /><circle cx="42" cy="7" r="1.6" />
        <path d="M23 0 L29 7 L23 14 L17 7 Z" />
        <path d="M10 7 L15 4.5 L15 9.5 Z M36 7 L31 4.5 L31 9.5 Z" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
    </div>
  );
}

export function Paisley({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 140" className={className} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      <path d="M50 135 C10 120 5 70 30 45 C50 25 80 30 85 55 C90 80 65 95 50 85 C38 77 42 60 55 60" />
      <path d="M50 120 C22 108 20 75 38 58 C52 45 72 50 74 66" strokeDasharray="2 4" />
      <path d="M85 55 C95 30 80 8 60 5" />
      <circle cx="55" cy="66" r="4" />
    </svg>
  );
}

/* Category icons in the style of the store banner */
export const CatIcon = {
  salwar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className="h-7 w-7"><path d="M9 3h6l1 3-2 2 3 8H7l3-8-2-2z" /><path d="M8 16l-1 5h4l1-5m0 0 1 5h4l-1-5" /></svg>
  ),
  kurti: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className="h-7 w-7"><path d="M9 3 5 5l1.5 4L8 8.3V21h8V8.3l1.5.7L19 5l-4-2c-.5 1.4-1.6 2-3 2s-2.5-.6-3-2z" /><path d="M12 5v4" /></svg>
  ),
  dupatta: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className="h-7 w-7"><path d="M7 3c0 7 3 11 9 13 2 .7 3 2.5 3 5" /><path d="M11 3c0 5 2 8 6 10" /><path d="M7 3h4M5 21c1-4 2-7 4-9" /></svg>
  ),
  inner: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className="h-7 w-7"><path d="M3 9c2 0 4 2.5 5 5.5 2.4-1 5.6-1 8 0 1-3 3-5.5 5-5.5" /><path d="M8 14.5c1.5 2 6.5 2 8 0M7 5l1 4m9-4-1 4" /></svg>
  ),
};
