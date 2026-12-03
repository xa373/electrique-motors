"use client";

import Image from "next/image";
import { Fragment, useRef, useState, useSyncExternalStore } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDownRight, Check, Plus, ShieldCheck, Zap } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/store/cart-store";

/* Finitions du vélo — le vert émeraude est la couleur d'origine */
const HERO_COLORS = [
  { name: "Émeraude", filter: "none", dot: "#2F6B5E" },
  { name: "Charbon", filter: "grayscale(1) brightness(0.82)", dot: "#3B3A38" },
  { name: "Gris perle", filter: "saturate(0.25) brightness(1.1)", dot: "#B9BDB4" },
];

const PRODUCT = {
  slug: "volt-urban-fold",
  name: "VOLT URBAN FOLD",
  tagline: 'Pliant fat 20" style café racer. Le grit de la ville, le confort en plus.',
  description:
    'Le VOLT URBAN FOLD marie l\'esprit café racer aux pneus fat 20" x 4.0". Moteur 250 W nominal, assistance coupée à 25 km/h conformément à la norme européenne EN 15194, batterie 48 V / 10.4 Ah certifiée UN 38.3 pour 70 km d\'autonomie. Suspension avant + selle Bumper, pliage rapide du guidon. Freins à disque hydrauliques et éclairage LED homologué.',
  priceEur: 1099,
  image: "/products/urban-fold.png",
};

const STATS = [
  { value: "250 W", label: "Moteur nominal" },
  { value: "70 km", label: "Autonomie" },
  { value: "48/72 h", label: "Expédition UE" },
];

const COMPLIANCE_CHIPS = ["EN 15194", "UN 38.3", "CE", "EPAC"];

function scrollToCollection() {
  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
}

/**
 * Lignes vertes aux couleurs du vélo — perspective à un point de fuite
 * situé sous le pédalier (800, 745) dans un viewBox 1600 × 900.
 */
function PerspectiveLines() {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      {/* Bandes vertes convergeant vers le point de fuite */}
      <polygon points="180,0 430,0 796,745 782,745" fill="#2F6B5E" opacity="0.9" />
      <polygon points="28,0 120,0 779,745 771,745" fill="#7BA08F" opacity="0.5" />
      <polygon points="702,0 742,0 803,745 800,745" fill="#2F6B5E" opacity="0.6" />
      <polygon points="1170,0 1420,0 818,745 804,745" fill="#2F6B5E" opacity="0.9" />
      <polygon points="1480,0 1572,0 829,745 821,745" fill="#7BA08F" opacity="0.5" />

      {/* Rayons au sol divergents */}
      <g stroke="#2F6B5E" strokeWidth="2" opacity="0.3">
        <line x1="800" y1="745" x2="-120" y2="900" />
        <line x1="800" y1="745" x2="200" y2="900" />
        <line x1="800" y1="745" x2="470" y2="900" />
        <line x1="800" y1="745" x2="800" y2="900" />
        <line x1="800" y1="745" x2="1130" y2="900" />
        <line x1="800" y1="745" x2="1400" y2="900" />
        <line x1="800" y1="745" x2="1720" y2="900" />
      </g>

      {/* Lignes horizontales du sol — resserrées vers l'horizon */}
      <g stroke="#2F6B5E" strokeWidth="2" opacity="0.25">
        <line x1="610" y1="769" x2="990" y2="769" />
        <line x1="430" y1="803" x2="1170" y2="803" />
        <line x1="160" y1="850" x2="1440" y2="850" />
        <line x1="-60" y1="902" x2="1660" y2="902" />
      </g>
    </svg>
  );
}

const emptySubscribe = () => () => {};

export function HeroVolt() {
  const [colorIndex, setColorIndex] = useState(0);
  // Détecte le montage côté client sans effet — évite tout écart d'hydratation
  // : les styles pilotés par le scroll ne sont appliqués qu'après hydratation.
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const sectionRef = useRef<HTMLElement>(null);
  const addItem = useCart((s) => s.addItem);

  // Parallaxe souris — style prototype Figma
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smx = useSpring(mouseX, { stiffness: 55, damping: 18 });
  const smy = useSpring(mouseY, { stiffness: 55, damping: 18 });

  const bikeX = useTransform(smx, [-0.5, 0.5], [-16, 16]);
  const bikeRotY = useTransform(smx, [-0.5, 0.5], [5, -5]);
  const bikeRotX = useTransform(smy, [-0.5, 0.5], [-3, 3]);
  const titleX = useTransform(smx, [-0.5, 0.5], [-10, 10]);
  const linesX = useTransform(smx, [-0.5, 0.5], [12, -12]);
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

  function handleAdd() {
    addItem(
      {
        slug: PRODUCT.slug,
        name: PRODUCT.name,
        tagline: PRODUCT.tagline,
        priceEur: PRODUCT.priceEur,
        image: PRODUCT.image,
        colorName: HERO_COLORS[colorIndex].name,
      },
      1
    );
    toast.success("VOLT URBAN FOLD ajouté au panier", {
      description: "Livraison offerte dès 499 € · TVA incluse",
    });
  }

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      aria-label="Volt Urban Fold — vélo électrique pliant certifié EPAC"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-white select-none"
    >
      {/* Fond blanc ultra + lignes vertes en perspective */}
      <motion.div style={{ x: linesX }} className="absolute inset-0 z-0" aria-hidden="true">
        <PerspectiveLines />
      </motion.div>

      {/* Halo menthe derrière le vélo */}
      <div
        aria-hidden="true"
        className="absolute z-[5] left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 h-[46%] w-[85%] md:w-[62%] rounded-full opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, #DFECE6 0%, rgba(223,236,230,0.4) 55%, transparent 100%)",
        }}
      />

      {/* Ombre portée douce sous les roues */}
      <div
        aria-hidden="true"
        className="absolute z-[15] left-1/2 -translate-x-1/2 top-[60%] md:top-[88.5%] h-5 md:h-8 w-[72%] md:w-[42%] rounded-[100%] bg-volt-ink/10 blur-lg md:blur-xl"
      />

      {/* Bloc titre : badge EPAC + titre géant + accroche */}
      <motion.div
        style={mounted ? { y: titleScrollY, opacity: contentOpacity } : { y: 0, opacity: 1 }}
        className="absolute top-[12.5%] md:top-[11%] inset-x-0 z-[30] flex flex-col items-center gap-2 md:gap-2.5 px-3"
      >
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, type: "spring", stiffness: 140, damping: 16 }}
          className="flex items-center gap-2 rounded-full border border-volt-emerald/30 bg-white/80 backdrop-blur px-4 py-1.5 shadow-sm"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-volt-emerald" strokeWidth={2.5} />
          <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.22em] text-volt-emerald-deep">
            E-Bike certifié EPAC
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-volt-emerald animate-pulse" aria-hidden="true" />
        </motion.div>

        <h1 className="text-center font-display leading-[0.88] tracking-[-0.005em] text-[clamp(2.6rem,10.5vw,10rem)]">
          {"VOLT URBAN FOLD".split("").map((ch, i) => (
            <motion.span
              key={i}
              className={`inline-block whitespace-pre ${i >= 11 ? "text-volt-emerald" : "text-volt-ink"}`}
              initial={{ y: 90, opacity: 0, rotate: 4 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ delay: 0.12 + i * 0.035, type: "spring", stiffness: 210, damping: 22 }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, type: "spring", stiffness: 120, damping: 16 }}
          className="max-w-lg text-center text-[13px] md:text-[15px] text-volt-smoke bg-white/70 backdrop-blur-sm rounded-full px-4 py-1.5"
        >
          {PRODUCT.tagline}
        </motion.p>
      </motion.div>

      {/* Vélo central — PNG transparent, parallaxe 3D */}
      <motion.div
        style={
          mounted
            ? {
                x: bikeX,
                y: bikeScrollY,
                scale: bikeScrollScale,
                rotateY: bikeRotY,
                rotateX: bikeRotX,
                transformPerspective: 1200,
                opacity: contentOpacity,
              }
            : {
                x: 0,
                y: 0,
                scale: 1,
                rotateY: 0,
                rotateX: 0,
                transformPerspective: 1200,
                opacity: 1,
              }
        }
        className="absolute inset-x-0 top-[26%] h-[38%] md:top-[24%] md:h-[68%] z-[20] flex items-start justify-center"
      >
        <motion.div
          key={colorIndex}
          initial={{ scale: 0.95, opacity: 0.4, rotate: -2 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 170, damping: 20 }}
          className="relative h-full aspect-[964/626] max-w-full"
        >
          <Image
            src="/products/urban-fold.png"
            alt={`Volt Urban Fold — finition ${HERO_COLORS[colorIndex].name}`}
            fill
            priority
            sizes="(max-width: 768px) 96vw, 1100px"
            style={{
              objectFit: "contain",
              filter: HERO_COLORS[colorIndex].filter,
              transition: "filter 500ms ease",
            }}
          />
        </motion.div>
      </motion.div>

      {/* Colonne gauche : prix, description, certifications */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9, type: "spring", stiffness: 120, damping: 16 }}
        style={mounted ? { opacity: contentOpacity } : { opacity: 1 }}
        className="absolute z-[30] left-4 md:left-12 top-[28%] hidden md:flex flex-col gap-4 max-w-[300px]"
      >
        <div className="flex flex-col gap-1.5 bg-white/90 backdrop-blur px-5 py-4 shadow-[4px_4px_0_0_var(--color-volt-emerald-deep)] border border-volt-ink/10">
          <span className="font-display text-3xl text-volt-ink leading-none">1 099 €</span>
          <span className="text-[11px] uppercase tracking-wider text-volt-smoke">
            TVA incluse · UE
          </span>
          <span className="flex items-center gap-1 text-[11px] font-medium text-volt-emerald-deep">
            <Zap className="h-3 w-3" /> 250 W · 25 km/h · 70 km
          </span>
        </div>

        <p className="hidden lg:block text-[11.5px] leading-relaxed text-volt-smoke max-w-[280px]">
          {PRODUCT.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {COMPLIANCE_CHIPS.map((chip) => (
            <span
              key={chip}
              className="border border-volt-emerald/35 bg-white/70 text-volt-emerald-deep text-[10px] font-bold tracking-wider px-2 py-1"
            >
              {chip}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Miniatures sélecteur de finition */}
      <motion.div
        style={{ y: thumbsY }}
        className="absolute z-[30] inset-x-0 top-[63%] md:inset-x-auto md:right-10 md:top-1/2 md:-translate-y-1/2 flex justify-center md:flex-col gap-2.5 md:gap-4"
      >
        {HERO_COLORS.map((color, i) => (
          <button
            key={color.name}
            onClick={() => setColorIndex(i)}
            aria-label={`Finition ${color.name}`}
            aria-pressed={colorIndex === i}
            className={`group relative bg-white shadow-md border transition-all duration-300 hover:-translate-y-1 ${
              colorIndex === i
                ? "border-volt-ink ring-2 ring-volt-emerald"
                : "border-volt-ink/10 hover:border-volt-ink/40"
            } h-14 w-[4.5rem] sm:h-16 sm:w-24 md:h-[4.7rem] md:w-28`}
          >
            <Image
              src="/products/urban-fold.png"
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

      {/* Trio de specs produit */}
      <motion.div
        style={mounted ? { opacity: contentOpacity } : { opacity: 1 }}
        className="absolute z-[30] inset-x-4 bottom-[6.2rem] md:inset-x-auto md:right-10 md:bottom-10 flex justify-center md:justify-end"
      >
        <div className="flex items-center gap-4 md:gap-7 bg-white/85 backdrop-blur border border-volt-emerald/25 px-5 md:px-8 py-3 shadow-[0_14px_40px_-24px_rgba(30,74,63,0.55)]">
          {STATS.map((stat, i) => (
            <Fragment key={stat.label}>
              {i > 0 && <span className="h-7 md:h-9 w-px bg-volt-emerald/25" aria-hidden="true" />}
              <div className="flex flex-col items-center">
                <span className="font-display text-base md:text-2xl text-volt-ink leading-none whitespace-nowrap">
                  {stat.value}
                </span>
                <span className="mt-1 md:mt-1.5 text-[8.5px] md:text-[10px] uppercase tracking-[0.16em] text-volt-smoke whitespace-nowrap">
                  {stat.label}
                </span>
              </div>
            </Fragment>
          ))}
        </div>
      </motion.div>

      {/* CTA : ajout panier + découverte collection */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, type: "spring", stiffness: 120, damping: 18 }}
        className="absolute z-[35] bottom-5 inset-x-4 md:inset-x-auto md:left-12 md:bottom-8 flex flex-col gap-3"
      >
        <div className="flex gap-2.5">
          <button
            onClick={handleAdd}
            className="group flex flex-1 md:flex-none items-center justify-center gap-2 bg-volt-emerald text-white px-4 md:px-10 py-3.5 md:py-4 text-[11px] sm:text-[12px] md:text-sm font-semibold uppercase tracking-[0.1em] md:tracking-[0.14em] transition-all duration-300 hover:bg-volt-emerald-deep hover:shadow-[6px_6px_0_0_rgba(30,74,63,0.35)]"
          >
            <Plus className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:rotate-90" />
            <span className="whitespace-nowrap">Ajouter au panier</span>
            <span className="whitespace-nowrap">{"· 1\u00A0099\u00A0€"}</span>
          </button>
          <button
            onClick={scrollToCollection}
            aria-label="Découvrir la collection"
            className="md:hidden h-[46px] w-[46px] shrink-0 items-center justify-center bg-white border border-volt-ink/25 text-volt-ink transition-colors hover:bg-volt-ink hover:text-white flex"
          >
            <ArrowDownRight className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={scrollToCollection}
          className="hidden md:flex items-center gap-2 self-start text-[13px] font-semibold uppercase tracking-[0.14em] text-volt-ink/70 hover:text-volt-emerald-deep transition-colors"
        >
          Découvrir la collection
          <ArrowDownRight className="h-4 w-4 transition-transform duration-300 hover:translate-y-0.5" />
        </button>

        <motion.p
          style={{ x: titleX }}
          className="hidden md:flex items-center gap-2 text-xs text-volt-smoke bg-white/75 backdrop-blur-sm px-2 py-1 self-start"
        >
          <Check className="h-3.5 w-3.5 text-volt-emerald" strokeWidth={3} />
          Conforme EN 15194 · Batterie UN 38.3 · Garantie 2 ans
        </motion.p>
      </motion.div>
    </section>
  );
}
