import Preloader from "@/components/sections/Preloader";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Manifesto from "@/components/sections/Manifesto";
import Collections from "@/components/sections/Collections";
import Offerings from "@/components/sections/Offerings";
import Featured from "@/components/sections/Featured";
import Lookbook from "@/components/sections/Lookbook";
import SteamIroning from "@/components/sections/SteamIroning";
import VisitStore from "@/components/sections/VisitStore";
import { getProducts } from "@/lib/catalog";

export default async function Home() {
  const counts: Record<string, number> = {};
  for (const p of await getProducts()) counts[p.category] = (counts[p.category] ?? 0) + 1;
  return (
    <main>
      <Preloader />
      <Hero />
      <Marquee />
      <Manifesto />
      <Collections counts={counts} />
      <Offerings />
      <Featured />
      <Lookbook />
      <SteamIroning />
      <VisitStore />
    </main>
  );
}
