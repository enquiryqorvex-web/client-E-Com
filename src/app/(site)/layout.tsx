import { Suspense } from "react";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import CustomCursor from "@/components/CustomCursor";
import WhatsAppFab from "@/components/WhatsAppFab";
import RosePetals from "@/components/RosePetals";
import Footer from "@/components/sections/Footer";

/** Storefront chrome. The owner portal (/owner) has its own plain layout. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <CustomCursor />
      <Navbar />
      <CartDrawer />
      {children}
      <Footer />
      <WhatsAppFab />
      <Suspense fallback={null}><RosePetals /></Suspense>
    </SmoothScroll>
  );
}
