"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  BatteryCharging,
  FileCheck2,
  Gauge,
  Recycle,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const NORMS = [
  {
    icon: Gauge,
    code: "25 km/h — coupure",
    detail:
      "L'assistance s'arrête automatiquement au-delà de 25 km/h. Au-delà, votre élan reste le vôtre : c'est la définition légale d'un vélo électrique.",
  },
  {
    icon: ShieldCheck,
    code: "250 W nominal",
    detail:
      "Puissance continue nominale maximale autorisée pour un EPAC en Europe. Celle de chaque modèle est indiquée sur sa fiche produit.",
  },
  {
    icon: BadgeCheck,
    code: "EN 15194:2018",
    detail:
      "Norme européenne des vélos à assistance électrique : sécurité électrique, électromagnétique et essais du système complet.",
  },
  {
    icon: FileCheck2,
    code: "EN ISO 4210",
    detail:
      "Sécurité des bicyclettes : cadre, fourche, freins et direction testés en laboratoire.",
  },
  {
    icon: BatteryCharging,
    code: "UN 38.3",
    detail:
      "Batteries lithium-ion certifiées transport + EN 50604-1 (véhicules légers électriques).",
  },
  {
    icon: Recycle,
    code: "RoHS & WEEE",
    detail:
      "Sans substances dangereuses — recyclage des déchets électroniques financé (Directive 2012/19/UE).",
  },
  {
    icon: RotateCcw,
    code: "Retours 14 jours",
    detail:
      "Droit de rétractation européen (Directive 2011/83/UE) — 14 jours pour changer d'avis.",
  },
  {
    icon: Truck,
    code: "Livraison UE",
    detail:
      "Expédition 48–72 h depuis notre entrepôt européen — TVA incluse, prix affiché = prix payé.",
  },
];

export function ComplianceSection() {
  return (
    <section
      id="conformite"
      data-scene="compliance"
      className="scroll-mt-20 relative py-20 md:py-28 px-4 md:px-10 border-t border-white/10"
    >
      <div className="max-w-[1400px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className="mb-12 md:mb-16"
        >
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-volt-emerald mb-3">
            06 — Conformité européenne
          </p>
          <h2 className="font-display uppercase text-volt-cream leading-[0.9] text-[clamp(2.6rem,6.5vw,5.5rem)] max-w-4xl">
            100% conforme.
            <br />
            Prêt à rouler dans l&apos;UE.
          </h2>
          <p className="mt-4 max-w-2xl text-sm md:text-base text-white/60 leading-relaxed">
            Chaque vélo électrique vendu ici — fat bikes, VTTAE, urbains,
            pliants et cargo — est un EPAC au sens du règlement (UE)
            168/2013 : moteur de 250 W nominal maximum, assistance
            électriquement coupée à 25 km/h, marquage CE et déclaration de
            conformité fournie avec le vélo. Aucun chiffre gonflé : les
            puissances, autonomies et poids affichés sont ceux du véhicule
            livré. Garantie légale de conformité de 2 ans (Directive (UE)
            2019/771) sur l&apos;ensemble du continent. Les motos, dirt bikes
            et snow scooters vendus ici sont des véhicules hors route
            (usage privé).
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {NORMS.map((n, i) => (
            <motion.div
              key={n.code}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 4) * 0.07, type: "spring", stiffness: 100, damping: 18 }}
              whileHover={{ y: -6, transition: { type: "spring", stiffness: 300 } }}
              className="group bg-[#101010] border border-white/10 p-5 md:p-6 hover:shadow-[8px_8px_0_0_#F70211] transition-shadow duration-300"
            >
              <div className="flex items-center gap-2.5 mb-3">
                <span className="h-10 w-10 flex items-center justify-center bg-volt-emerald text-white group-hover:bg-white group-hover:text-black transition-colors">
                  <n.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display uppercase text-lg text-volt-cream tracking-wide">
                  {n.code}
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed text-white/55">{n.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Bandeau garantie */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className="mt-10 md:mt-14 relative overflow-hidden bg-[#131313] border border-white/10 text-volt-cream p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-4 md:gap-8"
        >
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-24 w-72 h-72 rounded-full opacity-20 blur-2xl"
            style={{ background: "#F70211" }}
          />
          <p className="font-display uppercase text-2xl md:text-3xl leading-tight shrink-0">
            Garantie légale
            <br />
            2 ans incluse.
          </p>
          <p className="text-sm text-volt-cream/75 leading-relaxed max-w-xl">
            Conformément à la Directive (UE) 2019/771, tous nos vélos et
            accessoires bénéficient de la garantie légale de conformité de
            2 ans. Batteries couvertes 2 ans / 1 000 cycles de charge.
            Déclaration de conformité EN 15194 disponible sur simple demande.
          </p>
          <span className="md:ml-auto shrink-0 font-display uppercase tracking-widest text-volt-emerald text-lg">
            CE · EN 15194 · ISO 4210
          </span>
        </motion.div>
      </div>
    </section>
  );
}
