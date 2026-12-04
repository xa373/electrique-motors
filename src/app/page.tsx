import { SiteNav } from "@/components/shop/site-nav";
import { HeroVolt } from "@/components/shop/hero-volt";
import { MarqueeStrip } from "@/components/shop/marquee-strip";
import { CollectionGrid } from "@/components/shop/collection-grid";
import { ExperienceDark } from "@/components/shop/experience-dark";
import { ComplianceSection } from "@/components/shop/compliance";
import { NewsletterSection } from "@/components/shop/newsletter";
import { SiteFooter } from "@/components/shop/site-footer";
import { CartDrawer } from "@/components/shop/cart-drawer";

export default function Home() {
  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#060606] text-volt-cream overflow-x-clip">
      <SiteNav />
      <main className="flex-1">
        <HeroVolt />
        <MarqueeStrip />
        <CollectionGrid />
        <ExperienceDark />
        <ComplianceSection />
        <NewsletterSection />
      </main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
