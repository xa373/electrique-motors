"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDownRight, Check, Zap } from "lucide-react";

const HERO_COLORS = [
  { name: "Sauge", filter: "none", dot: "#9CA98B" },
  { name: "Terracotta", filter: "hue-rotate(-62deg) saturate(1.45) brightness(1.02)", dot: "#D96C3F" },
  { name: "Charbon", filter: "grayscale(1) brightness(0.8)", dot: "#3B3A38" },
];

const RAYS_VIEWBOX = "0 0 1000 330";
// Rayons fan-out style rétro : point de fuite derrière le vélo, gaps crème entre rayons
const RAYS = [
  "500,-90 20,330 165,330",
  "500,-90 255,330 390,330",
  "500,-90 445,330 645,330",
  "500,-90 695,330 830,330",
  "500,-90 915,330 1075,330",
];

function scrollToCollection() {
  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
}

export function HeroVolt() {
  const [colorIndex, setColorIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  // Parallaxe souris — style prototype Figma
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smx = useSpring(mouseX, { stiffness: 55, damping: 18 });
  const smy = useSpring(mouseY, { stiffness: 55, damping: 18 });

  const bikeX = useTransform(smx, [-0.5, 0.5], [-16, 16]);
  const bikeRotY = useTransform(smx, [-0.5, 0.5], [5, -5]);
  const bikeRotX = useTransform(smy, [-0.5, 0.5], [-3, 3]);
  const titleX = useTransform(smx, [-0.5, 0.5], [-10, 10]);
  const stripesX = useTransform(smx, [-0.5, 0.5], [10, -10]);
  const raysX = useTransform(smx, [-0.5, 0.5], [-18, 18]);
  const thumbsY = useTransform(smy, [-0.5, 0.5], [-10, 10]);

  // Parallaxe scroll — transition immersive vers la collection
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const titleScrollY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const bikeScrollY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const bikeScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  function handleMouseMove(e: React.MouseEvent) {
    mouseX.set(e.clientX / window.innerWidth - 0.5);
    mouseY.set(e.clientY / window.innerHeight - 0.5);
  }

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      aria-label="Volt Rider 2 — vélo électrique phare"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-volt-cream select-none"
    >
      {/* Bandes verticales orange */}
      <motion.div style={{ x: stripesX }} className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-y-0 left-[26%] w-[3%] min-w-3 bg-volt-orange" />
        <div className="absolute inset-y-0 left-[37%] w-[17%] min-w-24 bg-volt-orange" />
        <div className="absolute inset-y-0 left-[62%] w-[3.5%] min-w-4 bg-volt-orange" />
      </motion.div>

      {/* Rayons en perspective (fan-out) */}
      <motion.svg
        style={{ x: raysX, opacity: contentOpacity }}
        viewBox={RAYS_VIEWBOX}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[110%] h-[40%] z-[5]"
      >
        {RAYS.map((points, i) => (
          <polygon key={i} points={points} fill="#E85D26" />
        ))}
      </motion.svg>

      {/* Titre géant */}
      <motion.h1
        style={{ x: titleX, y: titleScrollY, opacity: contentOpacity }}
        className="absolute top-[6.5%] inset-x-0 z-[10] text-center font-display leading-[0.86] tracking-[-0.005em] text-[#343330] text-[clamp(3.4rem,14.5vw,14rem)] px-2"
      >
        {"VOLT RIDER 2".split("").map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block whitespace-pre"
            initial={{ y: 90, opacity: 0, rotate: 4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ delay: 0.12 + i * 0.035, type: "spring", stiffness: 210, damping: 22 }}
          >
            {ch}
          </motion.span>
        ))}
      </motion.h1>

      {/* Vélo central — PNG transparent, superposition fidèle à la maquette */}
      <motion.div
        style={{
          x: bikeX,
          y: bikeScrollY,
          scale: bikeScrollScale,
          rotateY: bikeRotY,
          rotateX: bikeRotX,
          transformPerspective: 1200,
          opacity: contentOpacity,
        }}
        className="absolute inset-x-0 top-[20%] h-[71%] z-[20] flex items-start justify-center"
      >
        <motion.div
          key={colorIndex}
          initial={{ scale: 0.95, opacity: 0.4, rotate: -2 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 170, damping: 20 }}
          className="relative w-[min(96vw,1380px)] h-full"
        >
          <Image
            src="/products/volt-rider-2.png"
            alt={`Volt Rider 2 — finition ${HERO_COLORS[colorIndex].name}`}
            fill
            priority
            sizes="(max-width: 768px) 96vw, 1380px"
            style={{
              objectFit: "contain",
              filter: HERO_COLORS[colorIndex].filter,
              transition: "filter 500ms ease",
            }}
          />
        </motion.div>
      </motion.div>

      {/* Étiquette prix flottante */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9, type: "spring", stiffness: 120, damping: 16 }}
        style={{ opacity: contentOpacity }}
        className="absolute z-[30] left-4 md:left-12 top-[30%] hidden sm:flex flex-col gap-1.5 bg-volt-paper/90 backdrop-blur px-4 py-3 shadow-[4px_4px_0_0_#2B2A28] border border-volt-ink/10"
      >
        <span className="font-display text-2xl md:text-3xl text-volt-ink leading-none">
          1 899 €
        </span>
        <span className="text-[11px] uppercase tracking-wider text-volt-smoke">
          TVA incluse · UE
        </span>
        <span className="flex items-center gap-1 text-[11px] font-medium text-volt-orange-deep">
          <Zap className="h-3 w-3" /> 250 W · 25 km/h · 110 km
        </span>
      </motion.div>

      {/* Miniatures sélecteur de couleur */}
      <motion.div
        style={{ y: thumbsY }}
        className="absolute z-[30] inset-x-0 top-[20.5%] md:inset-x-auto md:right-10 md:top-1/2 md:-translate-y-1/2 flex justify-center md:flex-col gap-2.5 md:gap-4"
      >
        {HERO_COLORS.map((color, i) => (
          <button
            key={color.name}
            onClick={() => setColorIndex(i)}
            aria-label={`Finition ${color.name}`}
            aria-pressed={colorIndex === i}
            className={`group relative bg-white shadow-md border transition-all duration-300 hover:-translate-y-1 ${
              colorIndex === i
                ? "border-volt-ink ring-2 ring-volt-orange"
                : "border-volt-ink/10 hover:border-volt-ink/40"
            } h-14 w-[4.5rem] sm:h-16 sm:w-24 md:h-[4.7rem] md:w-28`}
          >
            <Image
              src="/products/volt-rider-2.png"
              alt=""
              fill
              sizes="120px"
              loading="eager"
              className="object-contain p-1"
              style={{ filter: color.filter }}
            />
            <span
              className={`absolute -bottom-1.5 -right-1.5 h-4 w-4 rounded-full border-2 border-white transition-transform duration-300 ${
                colorIndex === i ? "scale-110" : "scale-90 group-hover:scale-100"
              }`}
              style={{ backgroundColor: color.dot }}
            />
          </button>
        ))}
      </motion.div>

      {/* CTA bas gauche */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, type: "spring", stiffness: 120, damping: 18 }}
        className="absolute z-[30] left-4 md:left-12 bottom-7 md:bottom-10 flex flex-col gap-3"
      >
        <button
          onClick={scrollToCollection}
          className="group flex items-center gap-3 bg-volt-ink text-volt-cream px-8 md:px-12 py-3.5 md:py-4 text-sm font-semibold uppercase tracking-[0.14em] transition-all duration-300 hover:bg-volt-orange hover:shadow-[6px_6px_0_0_#2B2A28]"
        >
          Découvrir la collection
          <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
        </button>
        <motion.p
          style={{ x: titleX }}
          className="hidden md:flex items-center gap-2 text-xs text-volt-smoke"
        >
          <Check className="h-3.5 w-3.5 text-volt-orange" strokeWidth={3} />
          Conforme EN 15194 · Garantie 2 ans · Livraison Europe
        </motion.p>
      </motion.div>

      {/* Indicateur scroll bas centre */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="absolute z-[30] bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-1"
        aria-hidden="true"
      >
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          className="block h-8 w-px bg-volt-ink/40"
        />
      </motion.div>
    </section>
  );
}
