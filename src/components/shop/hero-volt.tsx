"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";

/* ------------------------------------------------------------------ */
/* Reproduction exacte de la référence : fond noir, deux bandes rouges */
/* verticales + rayons en perspective, titre géant knockout, vélo      */
/* détouré, bouton "Shop now", 3 vignettes blanches.                   */
/* Géométrie relevée au pixel sur la maquette 1697 × 927.              */
/* ------------------------------------------------------------------ */

const RED = "#FD454C";
const CREAM = "#F6F4EF";
const BLACK = "#060606";

/* Bandes verticales élargies : x 441→617 et 656→832 (en % pour le clip knockout) */
const STRIPE_1 = { left: 25.99, right: 36.36 };
const STRIPE_2 = { left: 38.66, right: 49.03 };

const emptySubscribe = () => () => {};

/* Vues galerie : zoom respiration Figma sur la même photo produit */
const VIEWS = [
  { id: "full", label: "Vue complète", scale: 1, origin: "50% 50%" },
  { id: "rear", label: "Moteur & roue arrière", scale: 1.85, origin: "26% 64%" },
  { id: "front", label: "Direction & fourche", scale: 1.65, origin: "74% 38%" },
] as const;

function scrollToCollection() {
  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
}

/* Fond vectoriel : bandes + rayons, étiré sur tout le hero */
function HeroBackdrop() {
  return (
    <svg
      viewBox="0 0 1697 927"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {/* Rayon gauche : prolongement exact de la bande 1 (bord haut = bord bas
          de la bande, 441→617 à y=760, avec 2 px de recouvrement), éventail
          élargi vers le coin bas-gauche (hors cadre volontairement). */}
      <polygon points="-424,927 441,758 617,758 470,927" fill={RED} />
      {/* Rayon droit : miroir du rayon gauche autour de x = 636,5 (axe des bandes) */}
      <polygon points="656,758 832,758 1697,927 803,927" fill={RED} />
      {/* Bandes verticales élargies (176 px, bords intérieurs inchangés) */}
      <rect x="441" y="0" width="176" height="760" fill={RED} />
      <rect x="656" y="0" width="176" height="760" fill={RED} />
    </svg>
  );
}

/* Le titre — rendu 3 fois : crème, puis noir clippé sur chaque bande */
function TitleFace({ color }: { color: string }) {
  return (
    <div
      className="w-full whitespace-nowrap text-center font-display uppercase"
      style={{
        color,
        fontSize: "9vw",
        lineHeight: 1,
        letterSpacing: "0.005em",
        transform: "scaleX(1.45)",
      }}
    >
      Électrique Motors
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

  /* Parallaxe souris — ressenti prototype Figma */
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smx = useSpring(mouseX, { stiffness: 55, damping: 18 });
  const smy = useSpring(mouseY, { stiffness: 55, damping: 18 });

  const bikeX = useTransform(smx, [-0.5, 0.5], [-14, 14]);
  const titleX = useTransform(smx, [-0.5, 0.5], [8, -8]);
  const thumbsY = useTransform(smy, [-0.5, 0.5], [-8, 8]);
  const backdropX = useTransform(smx, [-0.5, 0.5], [10, -10]);

  /* Parallaxe scroll — sortie immersive vers la boutique */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const titleScrollY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const bikeScrollY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  function handleMouseMove(e: React.MouseEvent) {
    mouseX.set(e.clientX / window.innerWidth - 0.5);
    mouseY.set(e.clientY / window.innerHeight - 0.5);
  }

  const activeView = VIEWS[view];

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      aria-label="ÉlectriqueMotors — fat bike électrique phare, certifié EPAC"
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden select-none"
      style={{ background: BLACK }}
    >
      {/* Fond noir + bandes rouges + rayons de perspective */}
      <motion.div style={mounted ? { x: backdropX } : { x: 0 }} className="absolute inset-0 z-0">
        <motion.div
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="h-full w-full"
        >
          <HeroBackdrop />
        </motion.div>
      </motion.div>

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
          aria-label="Électrique Motors"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 90, damping: 18, delay: 0.15 }}
          className="relative"
        >
          <TitleFace color={CREAM} />
          {/* Knockout noir sur bande 1 */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              clipPath: `inset(0% ${100 - STRIPE_1.right}% 0% ${STRIPE_1.left}%)`,
            }}
          >
            <TitleFace color={BLACK} />
          </div>
          {/* Knockout noir sur bande 2 */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              clipPath: `inset(0% ${100 - STRIPE_2.right}% 0% ${STRIPE_2.left}%)`,
            }}
          >
            <TitleFace color={BLACK} />
          </div>
        </motion.div>
      </motion.div>

      {/* Ombre de contact sous les roues */}
      <div
        aria-hidden="true"
        style={{ bottom: "2%" }}
        className="absolute z-[15] left-[50.25%] -translate-x-1/2 h-4 w-[34%] rounded-[100%] bg-black/70 blur-md"
      />

      {/* Vélo détouré — ancré au sol, parallaxe + zoom galerie */}
      <motion.div
        style={
          mounted
            ? { x: bikeX, y: bikeScrollY, opacity: contentOpacity, bottom: "3%", height: "86%" }
            : { x: 0, y: 0, opacity: 1, bottom: "3%", height: "86%" }
        }
        className="absolute z-20 left-[50.25%] -translate-x-1/2 w-[94%] md:w-auto flex items-end justify-center"
      >
        <motion.div
          initial={{ x: 140, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 60, damping: 16, delay: 0.25 }}
          className="relative h-full aspect-[1200/1242] max-w-full"
        >
          <motion.div
            animate={{
              scale: activeView.scale,
              x: activeView.id === "rear" ? "4%" : activeView.id === "front" ? "-3%" : "0%",
            }}
            transition={{ type: "spring", stiffness: 110, damping: 19 }}
            style={{ transformOrigin: activeView.origin, height: "100%", width: "100%" }}
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-full"
            >
              <Image
                src="/products/rider2-cut.png"
                alt="Fat bike électrique vert sauge Électrique Motors, vue trois-quarts arrière"
                fill
                priority
                sizes="(max-width: 768px) 94vw, 900px"
                style={{ objectFit: "contain", objectPosition: "bottom center" }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bouton Shop now */}
      <motion.button
        onClick={scrollToCollection}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, type: "spring", stiffness: 120, damping: 16 }}
        whileHover={{ scale: 1.02, backgroundColor: "#161616" }}
        whileTap={{ scale: 0.97 }}
        className="absolute z-40 left-[3%] bottom-[3.4%] h-[5.2%] min-h-[46px] w-[46%] sm:w-[34%] md:w-[22.9%] min-w-[150px] bg-[#232323] text-white text-[13px] md:text-[15px] font-medium tracking-wide"
      >
        Shop now
      </motion.button>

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
            transition={{ delay: 0.7 + i * 0.12, type: "spring", stiffness: 130, damping: 17 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className={`group relative aspect-square overflow-hidden bg-white transition-shadow duration-300 ${
              view === i
                ? "ring-2 ring-[#FD454C] ring-offset-2 ring-offset-black"
                : "hover:shadow-[0_10px_30px_-10px_rgba(253,69,76,0.5)]"
            }`}
          >
            <Image
              src={`/products/thumb-${i + 1}.png`}
              alt=""
              fill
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
        className="absolute z-40 right-[3%] top-[13%] hidden md:flex items-center gap-2 border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-white/70 backdrop-blur-sm"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#FD454C]" aria-hidden="true" />
        {activeView.label}
      </motion.p>
    </section>
  );
}
