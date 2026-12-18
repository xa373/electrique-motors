"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/shop/logo-mark";

/* ================================================================== */
/* INTRO MARQUE — scène d'entrée « Netflix ».                          */
/*                                                                     */
/* ROBUSTESSE : l'overlay est rendu DANS LE HTML SERVEUR — noir plein  */
/* écran dès la première peinture, AVANT même que le JS ne démarre.    */
/* Toutes les animations d'entrée sont en CSS pur (globals.css).       */
/*                                                                     */
/* PRÉCHARGEMENT (demande client : « profite de la scène du début      */
/* pour charger des éléments, la section héros doit apparaître d'un    */
/* coup ») : pendant la scène, on charge les visuels du héros puis les */
/* premiers visuels produits ; l'overlay ne se lève QUE quand le       */
/* préchargement est terminé (ou au plafond de sécurité réseau).       */
/* La ligne rouge du bas double comme barre de progression.            */
/*                                                                     */
/* • Jouée À CHAQUE chargement (comme l'intro Netflix)                 */
/* • Clic / touche = passer l'intro                                    */
/* • prefers-reduced-motion : intro désactivée (CSS + JS)              */
/* • Défilement verrouillé pendant la scène (lenis.stop + overflow)    */
/* • SSR = client (phase « intro » identique) → zéro mismatch.         */
/* ================================================================== */

const WORD = "ÉLECTRIQUE MOTORS";

/* Visuels critiques du héros — préchargés immédiatement */
const HERO_ASSETS = [
  "/products/rider2-cut.webp",
  "/products/thumb-1.png",
  "/products/thumb-2.png",
  "/products/thumb-3.png",
];

type Phase = "intro" | "out" | "gone";

/* Durées maîtresses :
   - temps minimum de scène (moment de marque) : 2,55 s ;
   - plafond de sécurité réseau : l'intro se lève même si un visuel
     traîne (le CSS prévoit le même plafond en fallback no-JS). */
const OUT_AT_MS = 2550;
const CAP_AT_MS = 6000;

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve(); // un visuel manquant ne bloque jamais l'intro
    img.src = src;
  });
}

export function BrandIntro() {
  /* Rendu serveur ET premier rendu client identiques (phase « intro ») :
     l'overlay est donc présent dans le HTML initial — visible à la
     première peinture, avant l'hydratation. */
  const [phase, setPhase] = useState<Phase>("intro");
  const phaseRef = useRef<Phase>("intro");
  const goneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const minElapsedRef = useRef(false);
  const loadedRef = useRef(false);
  const progressRef = useRef({ done: 0, total: 0 });

  const go = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  /* Sortie : seulement quand le moment de marque EST ÉCOULÉ ET le
     préchargement terminé. Les deux conditions sont réunies par des
     timers / promesses qui rappellent tryExit. */
  const tryExit = () => {
    if (phaseRef.current !== "intro") return;
    if (!minElapsedRef.current || !loadedRef.current) return;
    go("out");
    if (goneTimerRef.current) clearTimeout(goneTimerRef.current);
    goneTimerRef.current = setTimeout(() => go("gone"), 700);
  };

  useEffect(() => {
    /* Mouvement réduit → pas d'intro (le CSS la masque déjà). */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => go("gone"), 0);
      return () => clearTimeout(t);
    }

    /* Verrouille le défilement pendant la scène :
       lenis interpolé + overflow natif en ceinture de sécurité */
    window.__lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    /* ——— Préchargement pendant la scène ———
       1) visuels du héros immédiatement ;
       2) premiers visuels produits (via /api/products). */
    let cancelled = false;
    const tracked: Array<Promise<void>> = [];

    const setProgress = () => {
      const { done, total } = progressRef.current;
      const p = total > 0 ? 0.12 + 0.88 * (done / total) : 0.12;
      rootRef.current?.style.setProperty("--bi-progress", String(Math.min(p, 1)));
    };
    const track = (promise: Promise<void>) => {
      progressRef.current.total += 1;
      setProgress();
      tracked.push(
        promise.then(() => {
          progressRef.current.done += 1;
          setProgress();
        })
      );
    };

    for (const src of HERO_ASSETS) track(preloadImage(src));

    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { success?: boolean; products?: Array<{ image?: string }> } | null) => {
        if (cancelled || !data?.success || !Array.isArray(data.products)) return;
        const imgs = data.products
          .slice(0, 12)
          .map((p) => p.image)
          .filter((s): s is string => Boolean(s));
        for (const src of imgs) {
          if (!HERO_ASSETS.includes(src)) track(preloadImage(src));
        }
      })
      .catch(() => {});

    /* Tout ce qui est tracké est résolu (succès ou échec) → prêt. */
    Promise.allSettled(tracked).then(() => {
      if (cancelled) return;
      loadedRef.current = true;
      tryExit();
    });

    /* Moment de marque minimum, puis plafond de sécurité réseau. */
    const minT = setTimeout(() => {
      minElapsedRef.current = true;
      tryExit();
    }, OUT_AT_MS);
    const capT = setTimeout(() => {
      loadedRef.current = true;
      tryExit();
    }, CAP_AT_MS);

    /* Passer l'intro — clic / tap / touche, immédiat */
    const skip = () => {
      if (phaseRef.current !== "intro") return;
      clearTimeout(minT);
      clearTimeout(capT);
      if (goneTimerRef.current) clearTimeout(goneTimerRef.current);
      go("out");
      goneTimerRef.current = setTimeout(() => go("gone"), 700);
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      cancelled = true;
      clearTimeout(minT);
      clearTimeout(capT);
      if (goneTimerRef.current) clearTimeout(goneTimerRef.current);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.__lenis?.start();
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  /* Libération du scroll à la fin (et au démontage) */
  useEffect(() => {
    if (phase === "gone") {
      window.__lenis?.start();
      document.body.style.overflow = "";
    }
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`brand-intro ${phase === "out" ? "brand-intro--out" : ""}`}
    >
      {/* Halo rouge central, comme un projecteur de scène */}
      <div
        className="bi-halo absolute h-[46vmin] w-[46vmin] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(247,2,17,0.22) 0%, rgba(247,2,17,0.06) 45%, transparent 72%)",
        }}
      />

      {/* Mot-symbole + balayage lumineux */}
      <div className="relative flex flex-col items-center gap-5 md:gap-7">
        <div className="bi-logo relative">
          {/* Flash derrière le logo au moment où il surgit */}
          <div
            className="bi-flash absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(247,2,17,0.55) 0%, transparent 65%)",
            }}
          />
          <LogoMark className="relative h-16 w-auto md:h-24" />
        </div>

        <div className="relative overflow-hidden px-2">
          <div
            className="flex whitespace-nowrap font-display uppercase leading-none"
            aria-label={WORD}
          >
            {WORD.split("").map((ch, i) => (
              <span
                key={i}
                className="bi-letter inline-block text-[9vw] tracking-[0.02em] text-[#F4F1EB] md:text-[4.6vw]"
                style={{ animationDelay: `${(0.34 + i * 0.026).toFixed(3)}s` }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </div>

          {/* Balayage rouge type « signature Netflix » */}
          <div
            className="bi-sweep pointer-events-none absolute inset-y-0 w-[38%]"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(247,2,17,0.20) 35%, rgba(255,255,255,0.22) 50%, rgba(247,2,17,0.20) 65%, transparent)",
              mixBlendMode: "screen",
            }}
          />
        </div>

        <p className="bi-caption text-[10px] uppercase tracking-[0.5em] text-white/35">
          Christmas Edition
        </p>
      </div>

      {/* Ligne rouge qui s'étend en bas — barre de progression du
          préchargement (--bi-progress piloté par le JS ci-dessus),
          amorçe du décor du héros */}
      <div
        className="bi-line absolute bottom-0 left-0 right-0 h-[3px] bg-[#F70211]"
      />
    </div>
  );
}
