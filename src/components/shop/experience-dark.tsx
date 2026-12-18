"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Check } from "lucide-react";

const CHIPS = ["250 W NOMINAL", "25 KM/H", "SANS PERMIS", "GARANTIE 2 ANS", "LIVRAISON UE"];

export function ExperienceDark() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });

  // Effet perspective : le visuel "atterrit" à plat au fur et à mesure du scroll
  const rotateX = useTransform(scrollYProgress, [0, 1], [38, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [0.35, 1]);
  const textY = useTransform(scrollYProgress, [0.2, 1], [90, 0]);
  const textOpacity = useTransform(scrollYProgress, [0.3, 0.85], [0, 1]);

  return (
    <section
      id="experience"
      data-scene="experience"
      className="relative text-volt-cream"
      aria-label="Expérience Volt"
    >
      <div ref={ref} className="relative h-[220vh]">
        <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden px-4">
          {/* Halo orange perspective */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full opacity-25 blur-[120px]"
            style={{
              background:
                "radial-gradient(circle, #F70211 0%, rgba(247,2,17,0.3) 45%, transparent 70%)",
            }}
          />

          <motion.div
            style={{ rotateX, scale, opacity, transformPerspective: 1100 }}
            className="relative z-10 w-[min(88vw,980px)] aspect-[16/10] md:aspect-[2/1]"
          >
            <div className="absolute inset-0 border border-volt-cream/15 shadow-[0_60px_120px_-40px_rgba(253,69,76,0.3)] overflow-hidden">
              <Image
                src="/products/experience-dark.webp"
                alt="Volt Urban Fold — vélo pliant électrique de nuit en ville"
                fill
                sizes="(max-width: 768px) 90vw, 980px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
            </div>
            {/* Étiquette flottante */}
            <div className="absolute -bottom-5 left-6 md:left-10 bg-volt-emerald text-white px-5 py-3 shadow-[6px_6px_0_0_rgba(234,229,220,0.15)]">
              <p className="font-display text-lg md:text-xl uppercase leading-none">
                Volt Urban Fold
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] mt-1 opacity-90">
                Édition nuit · 21 kg · plié en 10 s
              </p>
            </div>
          </motion.div>

          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="relative z-10 mt-16 md:mt-20 text-center"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-volt-emerald mb-4">
              04 — L&apos;Expérience
            </p>
            <h2 className="font-display uppercase leading-[0.9] text-[clamp(2.4rem,7vw,6rem)]">
              Né pour la ville.
              <br />
              <span className="text-volt-emerald">Construit pour l&apos;Europe.</span>
            </h2>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {CHIPS.map((c) => (
                <span
                  key={c}
                  className="flex items-center gap-1.5 border border-volt-cream/20 bg-volt-cream/5 px-3 py-1.5 text-[11px] font-bold tracking-widest text-volt-cream/85"
                >
                  <Check className="h-3 w-3 text-volt-emerald" strokeWidth={3} />
                  {c}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
