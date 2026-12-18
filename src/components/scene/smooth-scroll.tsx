"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ================================================================== */
/* SMOOTH SCROLL — Lenis connecté à GSAP ScrollTrigger.                */
/*                                                                     */
/* Recette officielle Lenis + GSAP :                                   */
/*   • lenis.on("scroll", ScrollTrigger.update) → ScrollTrigger suit   */
/*     la position interpolée (pas de décalage scrub/contenu) ;        */
/*   • gsap.ticker.add(raf) → une seule boucle rAF pour tout ;         */
/*   • gsap.ticker.lagSmoothing(0) → pas de « saut » après un onglet   */
/*     inactif.                                                        */
/*                                                                     */
/* • Desktop (souris/trackpad) : interpolation douce → défilement      */
/*   « beurre », fin des à-coups pendant le scrub de la scène.         */
/* • Mobile / tactile : défilement NATIF conservé (momentum iOS,       */
/*   zéro surcoût JS) — syncTouch reste désactivé.                     */
/* • prefers-reduced-motion : aucune interception.                     */
/* • Les ancres (#collection, #top…) passent par lenis.scrollTo.       */
/* ================================================================== */

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

const ANCHOR_OFFSET = -72; // compense la nav fixe (scroll-mt équivalent)

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* iOS : la barre d'adresse qui se replie déclenche un « resize »
       → ScrollTrigger.refresh() EN PLEIN DÉFILEMENT → recalibrage de
       toute la timeline = à-coups / sauts visibles. Ce réglage ignore
       ces micro-resizes mobiles — fin des bugs pendant le scroll. */
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* La scène d'intro doit toujours déboucher sur le héros : on
       désactive la restauration de position du navigateur — à chaque
       chargement, la narration recommence du début. */
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false, // tactile = natif (perf mobile)
      touchMultiplier: 1.4,
    });
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    /* Ancres internes → défilement interpolé (nav, logo, footer) */
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = href === "#top" ? 0 : document.querySelector(href);
      if (target === null) return;
      e.preventDefault();
      if (href === "#top") {
        lenis.scrollTo(0, { duration: 1.2 });
      } else {
        lenis.scrollTo(target as HTMLElement, {
          offset: ANCHOR_OFFSET,
          duration: 1.2,
        });
      }
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  return null;
}
