"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { HeroDecor } from "@/components/scene/hero-decor";

/* ------------------------------------------------------------------ */
/* HÉROS — reproduction de la référence : fond noir, deux bandes       */
/* rouges verticales (portées par la PerspectiveScene), titre géant    */
/* italique « VOL T RIDER 3 » (T rouge) sur QUASIMENT toute la ligne,  */
/* vélo détouré posé au sol (léger basculement du nez), PRIX affiché   */
/* À LA VERTICALE sur mobile (ne déborde plus sur les bandes rouges),  */
/* rangée prix horizontale sur desktop. Sans bouton Shop now — la      */
/* navigation mène à la collection.  3 vignettes galerie (desktop).    */
/*                                                                     */
/* Décor Noël (pack SVG fourni) via HeroDecor — permanent.             */
/* ------------------------------------------------------------------ */

const RED = "#F70211";
const CREAM = "#F6F4EF";

/* Bandes verticales du héros — géométrie portée par la PerspectiveScene
   (385→617 et 656→888 dans le viewBox 1697×927). NON modifiées ici : le
   titre passe désormais DEVANT avec un liseré sombre (rendu maquette). */

/* Basculement du vélo : nez vers le bas, roues posées au sol.
   Pivot = point de contact du pneu arrière (23.9 %, bas de l'image).
   Sans modifier les bandes rouges : c'est le vélo qui s'assoit. */
const BIKE_TILT_DESKTOP = 3.8;
const BIKE_TILT_MOBILE = 3.2;

const emptySubscribe = () => () => {};

/* Vues galerie : zoom respiration Figma sur la même photo produit */
const VIEWS = [
  { id: "full", label: "Vue complète", scale: 1, origin: "50% 50%" },
  { id: "rear", label: "Moteur & roue arrière", scale: 1.85, origin: "26% 64%" },
  { id: "front", label: "Direction & fourche", scale: 1.65, origin: "74% 38%" },
] as const;

/* Le titre du héros — rendu maquette : italique marqué, lettres crème
   qui PASSENT devant les bandes avec un liseré sombre (comme la
   référence), « T » de VOLT en rouge. Le corps (vw) est calé pour que
   « VOLT RIDER 3 » couvre QUASIMENT toute la largeur de sa ligne. */
function TitleFace({ color, accent }: { color: string; accent: string }) {
  return (
    <div
      className="w-full whitespace-nowrap text-center font-display uppercase"
      style={{
        color,
        fontSize: "13.2vw",
        lineHeight: 0.98,
        letterSpacing: "0.012em",
        transform: "scaleX(1.45) skewX(-7deg)",
        transformOrigin: "50% 50%",
        /* Liseré noir fin + ombre douce : sépare les lettres des bandes
           rouges sans jamais les « trouer » (rendu identique à la maquette) */
        WebkitTextStroke: "0.016em rgba(0,0,0,0.9)",
        textShadow: "0 6px 34px rgba(0,0,0,0.65), 0 1px 0 rgba(0,0,0,0.5)",
      }}
    >
      VOL<span style={{ color: accent, WebkitTextStroke: "0.016em rgba(0,0,0,0.9)" }}>T</span> RIDER 3
    </div>
  );
}

export function HeroVolt() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const sectionRef = useRef<HTMLElement>(null);
  const [view, setView] = useState(0);
  const [tilt, setTilt] = useState(BIKE_TILT_DESKTOP);

  /* Basculement selon la largeur d'écran */
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setTilt(mq.matches ? BIKE_TILT_MOBILE : BIKE_TILT_DESKTOP);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  /* Parallaxe souris — ressenti prototype Figma */
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smx = useSpring(mouseX, { stiffness: 55, damping: 18 });
  const smy = useSpring(mouseY, { stiffness: 55, damping: 18 });

  const bikeX = useTransform(smx, [-0.5, 0.5], [-14, 14]);
  const titleX = useTransform(smx, [-0.5, 0.5], [8, -8]);
  const thumbsY = useTransform(smy, [-0.5, 0.5], [-8, 8]);

  /* Parallaxe scroll — sortie immersive vers la boutique */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const titleScrollY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  /* Sortie du vélo : il s'enfonce d'abord (opaque), puis s'estompe —
     jamais de géométrie du fond visible à travers lui. */
  const bikeScrollY = useTransform(scrollYProgress, [0, 1], [0, 190]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.3, 0.62, 0.85], [1, 1, 0.72, 0]);

  function handleMouseMove(e: React.MouseEvent) {
    mouseX.set(e.clientX / window.innerWidth - 0.5);
    mouseY.set(e.clientY / window.innerHeight - 0.5);
  }

  const activeView = VIEWS[view];

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      aria-label="Électrique Motors — Volt Rider 3, fat bike électrique phare, assistance 25 km/h"
      data-scene="hero"
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden select-none"
    > {/* Le fond (bandes rouges + lignes au sol) vient de la PerspectiveScene fixe */}

      {/* Décor hiver vectoriel — sapins, boules, lanterne & cadeaux */}
      <HeroDecor />

      {/* Titre géant — couche crème + copies noires clippées aux bandes */}
      <motion.div
        style={
          mounted
            ? { y: titleScrollY, x: titleX, opacity: contentOpacity }
            : { y: 0, x: 0, opacity: 1 }
        }
        className="absolute inset-x-0 top-[13%] md:top-[9%] z-10"
      >
        <motion.div
          role="heading"
          aria-level={1}
          aria-label="Volt Rider 3"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 90, damping: 18, delay: 0.05 }}
          className="relative"
        >
          <TitleFace color={CREAM} accent={RED} />
        </motion.div>

        {/* Texte court + PRIX — mobile : prix AFFICHÉ À LA VERTICALE
            (écriture en colonne, calé dans la marge noire gauche — ne
            déborde plus sur les bandes rouges). Desktop : rangée
            horizontale sous le titre. */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.45, ease: "easeOut" }}
          className="mt-[1.6vh] px-[4.5%] md:mt-[2.6vh] md:px-[6.5%]"
        >
          <p className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.34em] text-white/85 md:text-[11px]">
            <span className="h-px w-6 bg-[#F70211]" aria-hidden="true" />
            Édition Noël
          </p>

          {/* MOBILE — prix vertical + méta compactes à côté */}
          <div className="flex items-start gap-2.5 md:hidden">
            <span
              className="font-display text-[30px] leading-none text-volt-cream"
              style={{ writingMode: "vertical-rl" }}
            >
              1 899&nbsp;€
            </span>
            <div className="flex flex-col gap-1 pt-0.5">
              <span className="text-xs text-white/50 line-through">2 199&nbsp;€</span>
              <span className="w-fit border border-white/60 bg-[#F70211] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white">
                -14&nbsp;%
              </span>
              <p className="max-w-[9.5rem] text-[10px] leading-snug text-white/65">
                Fat bike 250&nbsp;W · Assistance 25 km/h · Livraison avant Noël
              </p>
            </div>
          </div>

          {/* DESKTOP — rangée horizontale */}
          <div className="hidden flex-wrap items-baseline gap-x-3 gap-y-1 md:flex">
            <span className="font-display text-[46px] leading-none text-volt-cream">
              1 899&nbsp;€
            </span>
            <span className="text-base text-white/45 line-through">2 199&nbsp;€</span>
            <span className="bg-[#F70211] px-1.5 py-0.5 text-[11px] font-bold tracking-wider text-white">
              -14&nbsp;%
            </span>
            <span className="mt-1 w-full text-xs text-white/65">
              Fat bike 250&nbsp;W · Assistance 25 km/h · Livraison avant Noël
            </span>
          </div>
          <span className="mt-2.5 block h-[3px] w-14 bg-[#F70211]" aria-hidden="true" />
        </motion.div>
      </motion.div>

      {/* Ombre de contact sous les roues — vélo posé au sol */}
      <div
        aria-hidden="true"
        className="absolute z-[15] left-[50.25%] -translate-x-1/2 bottom-[2.3%] h-4 w-[36%] rounded-[100%] bg-black/70 blur-md"
      />

      {/* Vélo détouré — ancré au sol, basculement nez vers le bas */}
      <motion.div
        style={
          mounted
            ? { x: bikeX, y: bikeScrollY, opacity: contentOpacity, bottom: "3.2%", height: "85%" }
            : { x: 0, y: 0, opacity: 1, bottom: "3.2%", height: "85%" }
        }
        className="absolute z-20 left-[50.25%] -translate-x-1/2 w-[94%] md:w-auto flex items-end justify-center"
      >
        <motion.div
          initial={{ x: 140, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 60, damping: 16, delay: 0.08 }}
          className="relative h-full aspect-[1200/1242] max-w-full"
        >
          {/* Basculement : pivot au contact du pneu arrière, qui reste posé.
              Promu en calque GPU stable (translateZ + backface) pour éviter
              les re-rastérisations de tuiles → plus de résidus verticaux
              pendant le défilement. */}
          <div
            className="h-full w-full"
            style={{
              transform: `rotate(${tilt}deg) translateZ(0)`,
              transformOrigin: "23.9% 100%",
              willChange: "transform",
              backfaceVisibility: "hidden",
            }}
          >
            <motion.div
              animate={{
                scale: activeView.scale,
                x: activeView.id === "rear" ? "4%" : activeView.id === "front" ? "-3%" : "0%",
              }}
              transition={{ type: "spring", stiffness: 110, damping: 19 }}
              className="relative"
              style={{ transformOrigin: activeView.origin, height: "100%", width: "100%" }}
            >
              <Image
                src="/products/rider2-cut.webp"
                alt="Volt Rider 3 — fat bike électrique vert sauge, vue trois-quarts arrière"
                fill
                priority
                sizes="(max-width: 768px) 94vw, 900px"
                style={{ objectFit: "contain", objectPosition: "bottom center" }}
              />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* Vignettes galerie (droite) */}
      <motion.div
        style={mounted ? { y: thumbsY } : { y: 0 }}
        className="absolute z-40 right-[2.6%] bottom-[3.5%] hidden md:flex flex-col gap-[2vh] w-[9.7%] max-w-[164px] min-w-[110px]"
      >
        {VIEWS.map((v, i) => (
          <motion.button
            key={v.id}
            onClick={() => setView(i)}
            aria-label={`Voir : ${v.label}`}
            aria-pressed={view === i}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12 + i * 0.06, type: "spring", stiffness: 130, damping: 17 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className={`group relative aspect-square overflow-hidden bg-white transition-shadow duration-300 ${
              view === i
                ? "ring-2 ring-[#F70211] ring-offset-2 ring-offset-black"
                : "hover:shadow-[0_10px_30px_-10px_rgba(247,2,17,0.5)]"
            }`}
          >
            <Image
              src={`/products/thumb-${i + 1}.png`}
              alt=""
              fill
              priority
              sizes="160px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.07]"
            />
          </motion.button>
        ))}
      </motion.div>

      {/* Légende de la vue active — portable */}
      <motion.p
        key={activeView.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute z-40 right-[3%] top-[31.5%] hidden md:flex items-center gap-2 border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-white/70 backdrop-blur-sm"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#F70211]" aria-hidden="true" />
        {activeView.label}
      </motion.p>
    </section>
  );
}
