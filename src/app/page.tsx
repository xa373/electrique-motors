import { SiteNav } from "@/components/shop/site-nav";
import { HeroVolt } from "@/components/shop/hero-volt";
import { MarqueeStrip } from "@/components/shop/marquee-strip";
import { CollectionGrid } from "@/components/shop/collection-grid";
import { GallerySection } from "@/components/shop/gallery";
import { ExperienceDark } from "@/components/shop/experience-dark";
import { ReviewsSection } from "@/components/shop/reviews";
import { NewsletterSection } from "@/components/shop/newsletter";
import { SiteFooter } from "@/components/shop/site-footer";
import { CartDrawer } from "@/components/shop/cart-drawer";
import { PerspectiveScene } from "@/components/scene/perspective-scene";
import { BrandIntro } from "@/components/scene/brand-intro";
import { SmoothScroll } from "@/components/scene/smooth-scroll";

export default function Home() {
  return (
    <div id="top" className="relative min-h-screen flex flex-col bg-black text-volt-cream overflow-x-clip">
      {/* Défilement fluide (Lenis + GSAP) — monté EN PREMIER pour que
          l'instance lenis existe avant le verrou de la scène d'intro. */}
      <SmoothScroll />

      {/* Scène d'entrée « Netflix » — jouée à chaque chargement, passable au clic. */}
      <BrandIntro />

      {/* Arrière-plan perspective persistant — vit derrière toute la
          navigation, modulé section par section (data-scene). */}
      <PerspectiveScene />

      <SiteNav />
      <main className="relative z-10 flex-1">
        <HeroVolt />
        <MarqueeStrip />
        <CollectionGrid />
        <GallerySection />
        <ExperienceDark />
        <ReviewsSection />
        <NewsletterSection />
      </main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
