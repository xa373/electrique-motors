"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

/* ================================================================== */
/* GALERIE — « en piste, en ville, en neige » : une sélection          */
/* d'images de la gamme, avec visionneuse plein écran (lightbox).      */
/* Fond transparent : la PerspectiveScene continue derrière.           */
/* ================================================================== */

type Shot = { src: string; alt: string; caption: string; tag: string; span?: boolean };

const SHOTS: Shot[] = [
  {
    src: "/products/rider2-cut.webp",
    alt: "Volt Rider 3 — fat bike vert sauge, vue de profil sur fond noir",
    caption: "Volt Rider 3 — l'icône de profil",
    tag: "Flagship",
    span: true,
  },
  {
    src: "/products/experience-dark.webp",
    alt: "Volt Urban Fold la nuit en ville, lumières urbaines",
    caption: "Nuit urbaine — Volt Urban Fold",
    tag: "Édition nuit",
  },
  {
    src: "/products/fat-rider.webp",
    alt: "Volt Fat Rider sur piste forestière",
    caption: "Volt Fat Rider — piste forestière",
    tag: "Fat bike",
  },
  {
    src: "/products/trail-rider.webp",
    alt: "Volt Trail Rider sur sentier de montagne",
    caption: "Volt Trail Rider — sentiers de montagne",
    tag: "Trail",
  },
  {
    src: "/products/engwe-x26.jpg",
    alt: "ENGWE X26, fat bike pliant tout-suspendu, sur terrain difficile",
    caption: "ENGWE X26 — dunes & neige",
    tag: "1401 Wh",
  },
  {
    src: "/products/cargo-electrique-1000.webp",
    alt: "Cargo Électrique Longtail, transport familial",
    caption: "Cargo Électrique Longtail — la famille à bord",
    tag: "Cargo",
  },
  {
    src: "/products/urban-fold.webp",
    alt: "Urban Fold, vélo pliant électrique de ville",
    caption: "Urban Fold — le pliant de ville",
    tag: "Pliant",
  },
  {
    src: "/products/volt-summit-gt.webp",
    alt: "VOLT SUMMIT GT, VTTAE tout-suspendu sur sentier",
    caption: "VOLT SUMMIT GT — le haut de gamme tout-suspendu",
    tag: "VTTAE",
  },
];

export function GallerySection() {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setOpen((o) => (o === null ? o : (o + dir + SHOTS.length) % SHOTS.length)),
    []
  );

  /* Clavier : Échap ferme, flèches naviguent */
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  const current = open === null ? null : SHOTS[open];

  return (
    <section
      id="galerie"
      aria-label="Galerie photos de la gamme"
      className="relative py-20 md:py-28 px-4 md:px-10"
    >
      <div className="max-w-[1400px] mx-auto">
        {/* En-tête */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className="mb-10 md:mb-14"
        >
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F70211] mb-3">
            03 — La Galerie
          </p>
          <h2 className="font-display uppercase text-volt-cream leading-[0.9] text-[clamp(2.6rem,6.5vw,5.5rem)]">
            En piste, en ville,
            <br />
            en neige
          </h2>
          <p className="mt-3 max-w-lg text-sm md:text-base text-white/60">
            La gamme en images. Cliquez pour ouvrir la visionneuse — flèches du
            clavier pour naviguer.
          </p>
        </motion.div>

        {/* Grille */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {SHOTS.map((s, i) => (
            <motion.button
              key={s.src}
              onClick={() => setOpen(i)}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 4) * 0.07, type: "spring", stiffness: 95, damping: 18 }}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              aria-label={`Agrandir : ${s.caption}`}
              className={`group relative overflow-hidden border border-white/10 bg-[#0c0c0c] text-left transition-colors duration-300 hover:border-[#F70211]/60 ${
                s.span ? "col-span-2 lg:col-span-2 row-span-2 aspect-[4/3] lg:aspect-auto" : "aspect-[4/3]"
              }`}
            >
              <Image
                src={s.src}
                alt={s.alt}
                fill
                sizes={s.span ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
              {/* Voile + légende au survol */}
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-70 group-hover:opacity-95 transition-opacity duration-300" />
              <span className="absolute top-2 left-2 bg-black/60 border border-white/15 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-white/80">
                {s.tag}
              </span>
              <span className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-2 p-3 md:p-4">
                <span className="text-[11px] md:text-[13px] font-semibold text-volt-cream leading-snug">
                  {s.caption}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/25 text-white/70 transition-all duration-300 group-hover:border-[#F70211] group-hover:text-white">
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Visionneuse plein écran */}
      <AnimatePresence>
        {current && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={current.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            data-lenis-prevent
            onClick={close}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/92 p-4 md:p-10 backdrop-blur-sm"
          >
            {/* Fermer */}
            <button
              onClick={close}
              aria-label="Fermer la visionneuse"
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Précédent / suivant */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              aria-label="Image précédente"
              className="absolute left-3 md:left-8 z-10 flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              aria-label="Image suivante"
              className="absolute right-3 md:right-8 z-10 flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.figure
              key={current.src}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 160, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-full w-full max-w-5xl"
            >
              <div className="relative mx-auto aspect-[16/10] max-h-[76vh] w-full overflow-hidden border border-white/15 bg-[#0a0a0a]">
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1000px"
                  className="object-contain"
                  priority
                />
              </div>
              <figcaption className="mt-4 flex items-center justify-between gap-4 text-white/80">
                <span className="text-sm md:text-base font-semibold">{current.caption}</span>
                <span className="text-xs tracking-[0.25em] text-white/45">
                  {((open ?? 0) + 1).toString().padStart(2, "0")} / {SHOTS.length.toString().padStart(2, "0")}
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
