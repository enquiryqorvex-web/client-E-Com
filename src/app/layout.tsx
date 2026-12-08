import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, Great_Vibes, Manrope } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"] });
const vibes = Great_Vibes({ variable: "--font-vibes", subsets: ["latin"], weight: "400" });
const body = Manrope({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NM Collections — Fashion · Boutique · Ladies Wear",
  description:
    "NM Collections: salwar sets, kurtis & dresses, leggings & dupattas, innerwear and steam ironing. Elegance is our tradition.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable} ${vibes.variable} ${body.variable} antialiased`}>
      <body className="grain min-h-screen">
        {children}
      </body>
    </html>
  );
}
