const words = ["Salwar Sets", "Kurtis", "Lehengas", "Leggings", "Dupattas", "Innerwear", "Steam Ironing", "Festive Wear"];

export default function Marquee() {
  const row = (rev = false, outline = false) => (
    <div className="flex overflow-hidden whitespace-nowrap py-3">
      <div className={`flex shrink-0 ${rev ? "animate-marquee-rev" : "animate-marquee"}`}>
        {[...words, ...words, ...words].map((w, i) => (
          <span key={i} className={`flex items-center gap-8 px-8 font-display text-4xl md:text-6xl ${outline ? "[-webkit-text-stroke:1px_#f2d48a] text-transparent" : "gold-foil-light"}`}>
            {w}
            <svg width="22" height="22" viewBox="0 0 24 24" className="text-[#f39ab4]" fill="currentColor" aria-hidden>
              <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
  return (
    <section className="relative -rotate-2 scale-105 overflow-hidden border-y-2 border-gold/70 bg-royal py-6 shadow-[0_20px_50px_-25px_rgba(74,16,40,.8)]">
      {row()}
      {row(true, true)}
    </section>
  );
}
