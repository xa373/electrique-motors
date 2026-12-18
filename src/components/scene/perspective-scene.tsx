"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
/* iOS : les micro-resizes de la barre d'adresse ne doivent JAMAIS
   relancer un refresh (recalibrage) pendant le défilement. */
ScrollTrigger.config({ ignoreMobileResize: true });

/* ================================================================== */
/* PERSPECTIVE SCENE — arrière-plan persistant de la boutique          */
/*                                                                     */
/* ARCHITECTURE « COUCHES PRÉ-COMPOSÉES » (fluidité maximale) :        */
/* chaque état de scène (héros, collection, expérience, newsletter,    */
/* footer) est un SVG plein écran peint UNE SEULE FOIS.                */
/* Le défilement n'anime PLUS aucun attribut SVG interne :             */
/*   • fondu enchaîné entre couches  → opacity (GPU)                   */
/*   • parallaxe de profondeur       → transform (GPU)                 */
/*   • poussière                     → calque HTML (GPU)               */
/* Résultat : zéro re-rastérisation du SVG pendant le scroll — les     */
/* calques sont composités par la carte graphique, comme une vidéo.    */
/*                                                                     */
/* Récit chromatique (inchangé) :                                      */
/*   héros        → composition d'origine, lignes rouges au sol        */
/*   collection   → INVERSION — le sol devient rouge, lignes noires    */
/*   expérience   → rouge dominant qui s'apaise                        */
/*   newsletter   → braise, les lignes rouges réapparaissent           */
/*   footer       → noir intense, lignes rouges discrètes              */
/*                                                                     */
/* Chaque section déclare son état via data-scene="…". Les bandes du   */
/* héros vivent dans leur propre couche (dissoutes très tôt).          */
/* Couleurs centralisées ci-dessous → modifiables globalement.         */
/* ================================================================== */

const RED = "#F70211"; // rouge signature
const BLACK = "#000000"; // noir intense
const CREAM = "#F6F4EF";

/* Zoom caméra MOBILE (miroir des règles CSS .sc-world) — et dézoom
   progressif vers la section 04 « L'Expérience » (demande client :
   l'arrière-plan mobile doit être un peu dézoomé à ce niveau). */
const ZOOM_TABLET = 1.24; // ≤ 1023 px (CSS)
const ZOOM_MOBILE = 1.44; // ≤ 767 px (CSS)
const DEZOOM_FACTOR = 1.12; // ~11 % de recul caméra vers la section 4

/* Repères géométriques (viewBox maquette 1697 × 927, héros d'origine) */
const AXIS_X = 636.5; // axe de fuite = axe des deux bandes
const FLOOR_Y = 620; // horizon (le sol « s'ouvre » au scroll)
const RAYS_Y = 758; // ancrage des deux lignes au sol

/* Les deux lignes rouges au sol — héritées des rayons du héros */
const RAY_LEFT = "-424,927 385,758 617,758 470,927";
const RAY_RIGHT = "656,758 888,758 1697,927 803,927";

/* Grille de perspective : horizontales à écart accéléré + verticales
   convergentes vers le point de fuite */
const GRID_H = [646, 682, 730, 792, 870];
const GRID_V = [150, 320, 520, 780, 1090, 1450];

/* Révélation du sol : le calque « collection » entre avec le sol sous
   le cadre (307/927 = 33,1 % de la hauteur) puis remonte. */
const FLOOR_RISE_PERCENT = 33.1;

type StateName =
  | "hero"
  | "collection"
  | "experience"
  | "newsletter"
  | "footer";

type SceneState = {
  /* Sol visible ? (héros = sol encore caché sous le cadre) */
  floor: string | null;
  gridR: number;
  gridB: number;
  raysR: number;
  raysB: number;
  raySpread: number;
  rayRise: number;
  glow: number;
  dust: number;
};

/* Récit chromatique du défilement :
   noir → inversion rouge (après la collection) → noir intense.
   Les transformations de rayons (spread / rise) sont CUITES dans le
   SVG de chaque couche → aucune écriture pendant le scroll. */
const STATES: Record<StateName, SceneState> = {
  /* Héros : composition d'origine — lignes rouges au sol, pas de sol */
  hero: {
    floor: null, gridR: 0, gridB: 0,
    raysR: 1, raysB: 0, raySpread: 1, rayRise: 0,
    glow: 0.45, dust: 0.7,
  },
  /* Collection : INVERSION — sol rouge dominant, lignes devenues noires */
  collection: {
    floor: RED, gridR: 0, gridB: 0.3,
    raysR: 0, raysB: 0.92, raySpread: 0.9, rayRise: -34,
    glow: 0.14, dust: 0.22,
  },
  /* Expérience : rouge qui s'apaise, lignes rouges fantômes qui reviennent */
  experience: {
    floor: "#d90412", gridR: 0.12, gridB: 0.18,
    raysR: 0.3, raysB: 0.7, raySpread: 1.02, rayRise: -16,
    glow: 0.3, dust: 0.35,
  },
  /* Newsletter : braise — les lignes rouges réapparaissent */
  newsletter: {
    floor: "#38070d", gridR: 0.2, gridB: 0,
    raysR: 0.8, raysB: 0, raySpread: 1, rayRise: -6,
    glow: 0.62, dust: 0.6,
  },
  /* Footer : noir intense, lignes rouges discrètes — retour au calme */
  footer: {
    floor: BLACK, gridR: 0.18, gridB: 0,
    raysR: 0.85, raysB: 0, raySpread: 1, rayRise: 0,
    glow: 0.55, dust: 0.65,
  },
};

const ORDER: StateName[] = [
  "hero",
  "collection",
  "experience",
  "newsletter",
  "footer",
];

/* Poussière lumineuse + étoiles — positions déterministes (SSR = client).
   Calque HTML : transform + opacity composités par le GPU. Uniquement
   des points crème/blanc très doux (aucun point rouge — choix de design).
   Champ d'étoiles élargi, fidèle à la maquette de nuit. */
const DUST = [
  { x: 128, y: 250, r: 2.2, c: CREAM, d: 8.5, w: 0 },
  { x: 512, y: 180, r: 1.9, c: CREAM, d: 9.5, w: 3.1 },
  { x: 918, y: 220, r: 2.4, c: CREAM, d: 8, w: 2.2 },
  { x: 1288, y: 270, r: 2, c: CREAM, d: 9.2, w: 1.1 },
  { x: 214, y: 560, r: 1.7, c: CREAM, d: 10.8, w: 5 },
  { x: 1010, y: 560, r: 1.8, c: CREAM, d: 9.8, w: 3.7 },
  { x: 445, y: 640, r: 1.2, c: CREAM, d: 10.2, w: 2.6 },
  /* Étoiles fixes du ciel — éclat très discret */
  { x: 92, y: 96, r: 1.3, c: "#FFFFFF", d: 7.4, w: 0.6 },
  { x: 246, y: 60, r: 1.1, c: "#FFFFFF", d: 8.8, w: 2.4 },
  { x: 396, y: 132, r: 1.5, c: CREAM, d: 7.9, w: 1.3 },
  { x: 552, y: 74, r: 1.2, c: "#FFFFFF", d: 9.1, w: 4.2 },
  { x: 702, y: 118, r: 1.4, c: CREAM, d: 8.2, w: 0.2 },
  { x: 856, y: 58, r: 1.1, c: "#FFFFFF", d: 9.6, w: 3.3 },
  { x: 996, y: 104, r: 1.5, c: CREAM, d: 7.6, w: 5.1 },
  { x: 1148, y: 66, r: 1.2, c: "#FFFFFF", d: 8.5, w: 1.8 },
  { x: 1302, y: 128, r: 1.4, c: CREAM, d: 9.3, w: 2.9 },
  { x: 1462, y: 88, r: 1.2, c: "#FFFFFF", d: 7.8, w: 4.6 },
  { x: 1596, y: 148, r: 1.4, c: CREAM, d: 8.9, w: 0.9 },
  { x: 320, y: 210, r: 1.0, c: "#FFFFFF", d: 10.4, w: 3.9 },
  { x: 1090, y: 178, r: 1.0, c: "#FFFFFF", d: 10.1, w: 2.1 },
];

/* Grille de perspective (colorisable) — mêmes classes que l'ancienne
   scène (sc-grid-r / sc-grid-b) pour les règles CSS mobile. */
function GridLines({ stroke }: { stroke: string }) {
  const common = {
    strokeWidth: 1.6,
    strokeOpacity: 0.55,
    vectorEffect: "non-scaling-stroke" as const,
  };
  return (
    <>
      {GRID_H.map((y) => (
        <line key={`h-${y}`} x1="0" y1={y} x2="1697" y2={y} stroke={stroke} {...common} />
      ))}
      {GRID_V.map((dx) => (
        <g key={`v-${dx}`}>
          <line x1={AXIS_X} y1={FLOOR_Y} x2={AXIS_X + dx} y2="927" stroke={stroke} {...common} />
          <line x1={AXIS_X} y1={FLOOR_Y} x2={AXIS_X - dx} y2="927" stroke={stroke} {...common} />
        </g>
      ))}
    </>
  );
}

/* Transformation des rayons CUITE (statique) : échelle symétrique
   autour du point de fuite + léger soulèvement. Jamais animée. */
function bakedRayTransform(spread: number, rise: number) {
  const parts = [
    `translate(${AXIS_X} ${RAYS_Y})`,
    `scale(${spread} 1)`,
    `translate(${-AXIS_X} ${-RAYS_Y})`,
  ];
  if (rise !== 0) parts.push(`translate(0 ${rise})`);
  return parts.join(" ");
}

/* ——— Une couche de scène = un état chromatique complet, peint une fois ——— */
function SceneLayer({ state }: { state: StateName }) {
  const s = STATES[state];
  const isHero = state === "hero";
  return (
    <div
      className="sc-layer absolute inset-0"
      data-state={state}
      style={isHero ? { opacity: 1 } : { opacity: 0, visibility: "hidden" }}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1697 927"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Ciel noir — chaque couche porte son ciel : les fondus se
            superposent sans jamais laisser le fond de page transparaître */}
        <rect x="0" y="0" width="1697" height="927" fill={BLACK} />

        {/* Sol + grille (cuits à l'état de cette couche) */}
        {s.floor !== null && (
          <g>
            <rect x="0" y={FLOOR_Y} width="1697" height={927 - FLOOR_Y} fill={s.floor} />
            <rect x="0" y={FLOOR_Y} width="1697" height={927 - FLOOR_Y} fill="url(#sc-shade)" />
            {s.gridB > 0 && (
              <g className="sc-grid-b" opacity={s.gridB}>
                <GridLines stroke="#000000" />
              </g>
            )}
            {s.gridR > 0 && (
              <g className="sc-grid-r" opacity={s.gridR}>
                <GridLines stroke={RED} />
              </g>
            )}
          </g>
        )}

        {/* Lueur d'horizon (cuite) */}
        <ellipse
          cx={AXIS_X}
          cy="782"
          rx="840"
          ry="285"
          fill="url(#sc-glow)"
          opacity={s.glow}
        />

        {/* Les deux lignes au sol — croisée rouge/noir cuite */}
        <g transform={bakedRayTransform(s.raySpread, s.rayRise)}>
          {s.raysB > 0 && (
            <g fill="#000000" opacity={s.raysB}>
              <polygon points={RAY_LEFT} />
              <polygon points={RAY_RIGHT} />
            </g>
          )}
          {s.raysR > 0 && (
            <g fill={RED} opacity={s.raysR}>
              <polygon points={RAY_LEFT} />
              <polygon points={RAY_RIGHT} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

export function PerspectiveScene() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const layerOf = (name: StateName) =>
      root.querySelector<HTMLElement>(`.sc-layer[data-state="${name}"]`);
    const stripes = root.querySelector<HTMLElement>(".sc-stripes-layer");
    const dustPar = root.querySelector<HTMLElement>(".sc-dust-par");
    const dust = root.querySelector<HTMLElement>(".sc-dust");
    const world = root.querySelector<HTMLElement>(".sc-world");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Mouvement réduit → une seule couche neutre, aucun ScrollTrigger */
    if (reduce) {
      ORDER.forEach((n) => {
        const el = layerOf(n);
        if (!el) return;
        gsap.set(el, {
          autoAlpha: n === "footer" ? 1 : 0,
        });
      });
      gsap.set(stripes, { autoAlpha: 0 });
      gsap.set(dust, { opacity: 0.5 });
      return;
    }

    let tl: gsap.core.Timeline | null = null;

    /* ——— MOBILE / TACTILE : dézoom caméra vers la section 04 ————
       L'échelle de base vient des règles CSS (.sc-world, 1.24 / 1.44
       selon la largeur). Quand la section « experience » remonte à
       l'écran, la caméra recule doucement de ~11 % — scrubbed, transform
       GPU uniquement, aucune re-rastérisation du SVG. Recréé ici UNE
       fois (pas dans build()) pour éviter tout clignotement au refresh. */
    let worldDezoom: gsap.core.Tween | null = null;
    if (!reduce && !window.matchMedia("(pointer: fine)").matches) {
      const expEl = document.querySelector<HTMLElement>('[data-scene="experience"]');
      if (expEl && world) {
        const baseScale = () =>
          window.matchMedia("(max-width: 767px)").matches ? ZOOM_MOBILE : ZOOM_TABLET;
        worldDezoom = gsap.fromTo(
          world,
          { scale: baseScale },
          {
            scale: () => baseScale() / DEZOOM_FACTOR,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: expEl,
              start: "top 95%",
              end: "top 12%",
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }

    const build = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-scene]")
      ).filter((el) => ORDER.includes(el.dataset.scene as StateName));

      if (!tl) {
        tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "max",
            scrub: 0.4, // lissage court — Lenis ajoute déjà son interpolation
            invalidateOnRefresh: true,
          },
        });
      }
      tl.clear();
      if (!sections.length) return;

      const total = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const finePointer = window.matchMedia("(pointer: fine)").matches;

      /* ——— Parallaxes différentielles (desktop) : transform GPU sur les
         DIV de couche — jamais à l'intérieur des SVG ———— */
      if (finePointer) {
        /* Poussé-in caméra sur tout le défilement */
        tl.to(world, { scale: 1.13, force3D: true, duration: 1 }, 0);
        /* Dérives verticales : chaque couche glisse à sa vitesse →
           profondeur (le héros descend plus vite que les fonds lointains) */
        tl.to(layerOf("hero"), { y: 42, duration: 1 }, 0);
        tl.to(layerOf("collection"), { y: 46, duration: 1 }, 0);
        tl.to(layerOf("experience"), { y: 34, duration: 1 }, 0);
        tl.to(layerOf("newsletter"), { y: 26, duration: 1 }, 0);
        tl.to(layerOf("footer"), { y: 22, duration: 1 }, 0);
        tl.to(dustPar, { y: 130, duration: 1 }, 0);
      }

      /* ——— Les bandes du héros se dissolvent TRÈS tôt (10 % du scroll)
         — opacity seule, calque GPU ———— */
      tl.to(stripes, { autoAlpha: 0.1, duration: 0.06, ease: "power1.out" }, 0);
      tl.to(stripes, { autoAlpha: 0, duration: 0.04 }, 0.06);

      /* ——— Fondu enchaîné entre états, calé sur les sections ————
         Une transition par changement de section, terminée quand la
         section atteint le tiers supérieur de l'écran. */
      let prevEnd = 0;
      sections.forEach((el, i) => {
        const name = el.dataset.scene as StateName;
        if (i === 0) return; // héros : état initial (SSR = visible)

        const top = el.getBoundingClientRect().top + window.scrollY;
        const e = Math.min(
          Math.max((top - window.innerHeight * 0.38) / total, prevEnd + 0.0005),
          1
        );
        const lead = Math.min(
          (window.innerHeight * 0.9) / total,
          (e - prevEnd) * 0.92
        );
        const st = Math.max(e - lead, prevEnd);
        const d = Math.max(e - st, 0.0005);
        const prev = ORDER[Math.max(ORDER.indexOf(name) - 1, 0)] ?? "hero";

        /* Fondu croisé : couche précédente sort, nouvelle entre */
        tl!.to(layerOf(prev), { autoAlpha: 0, duration: d }, st);
        tl!.to(layerOf(name), { autoAlpha: 1, duration: d }, st);

        /* Première transition : le sol de la couche « collection »
           remonte de sous le cadre (transform GPU, pas d'attribut SVG).
           fromTo → stable même après un rebuild en cours de scroll. */
        if (name === "collection") {
          tl!.fromTo(
            layerOf("collection"),
            { yPercent: FLOOR_RISE_PERCENT },
            { yPercent: 0, duration: d },
            st
          );
        }

        /* Poussière : intensité de l'état (opacity HTML, GPU) */
        tl!.to(dust, { opacity: STATES[name].dust, duration: d }, st);

        prevEnd = e;
      });
    };

    build();

    /* Recalibrage après tout changement de mise en page (images,
       filtres produits, resize) — débouncé : chaque chargement d'image
       ne doit pas relancer un refresh coûteux pendant le défilement. */
    let refreshT: ReturnType<typeof setTimeout> | null = null;
    const scheduleRefresh = () => {
      if (refreshT) clearTimeout(refreshT);
      refreshT = setTimeout(() => ScrollTrigger.refresh(), 220);
    };
    const onRefresh = () => {
      requestAnimationFrame(() => {
        build();
        ScrollTrigger.update();
      });
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    const ro = new ResizeObserver(scheduleRefresh);
    ro.observe(document.body);

    /* Parallaxe pointeur très subtile (desktop uniquement) — transform
       sur le calque racine, composité par le GPU. */
    let onMove: ((e: PointerEvent) => void) | null = null;
    if (window.matchMedia("(pointer: fine)").matches) {
      const dx = gsap.quickTo(root, "x", { duration: 1, ease: "power3.out" });
      const dy = gsap.quickTo(root, "y", { duration: 1, ease: "power3.out" });
      onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        dx(nx * -12);
        dy(ny * -7);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      if (refreshT) clearTimeout(refreshT);
      ro.disconnect();
      if (onMove) window.removeEventListener("pointermove", onMove);
      worldDezoom?.scrollTrigger?.kill();
      worldDezoom?.kill();
      tl?.scrollTrigger?.kill();
      tl?.kill();
      gsap.killTweensOf([
        ...ORDER.map((n) => layerOf(n)),
        stripes, dustPar, dust, world, root,
      ].filter(Boolean));
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="sc-root pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Monde caméra : toutes les couches de scène + les bandes.
          Le zoom caméra (CSS mobile / GSAP desktop) s'applique à CE
          calque div → transform GPU, aucun SVG re-rastérisé. */}
      <div className="sc-world absolute inset-0">
        {ORDER.map((state) => (
          <SceneLayer key={state} state={state} />
        ))}

        {/* Bandes verticales du héros — couche dédiée, dissoute très tôt */}
        <div className="sc-stripes-layer absolute inset-0">
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 1697 927"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <g fill={RED}>
              <rect x="385" y="0" width="232" height="760" />
              <rect x="656" y="0" width="232" height="760" />
            </g>
          </svg>
        </div>
      </div>

      {/* Poussière lumineuse — CALQUE HTML : transform + opacity composités
          par le GPU, indépendant du zoom caméra (comme l'ancienne scène) */}
      <div className="sc-dust-par absolute inset-0">
        <div className="sc-dust absolute inset-0" style={{ opacity: 0.7 }}>
          {DUST.map((p, i) => (
            <span
              key={i}
              className="sc-dust-dot"
              style={{
                left: `${(p.x / 1697) * 100}%`,
                top: `${(p.y / 927) * 100}%`,
                width: `${p.r * 2.4}px`,
                height: `${p.r * 2.4}px`,
                background: p.c,
                boxShadow: `0 0 ${(p.r * 3.5).toFixed(1)}px ${p.r}px ${p.c}`,
                animationDuration: `${p.d}s`,
                animationDelay: `${p.w}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Vignette — creuse les bords, renforce la profondeur (hors zoom) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 44%, transparent 52%, rgba(0,0,0,0.6) 100%)",
        }}
      />
    </div>
  );
}
