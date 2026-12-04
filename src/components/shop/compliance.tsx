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
    icon: BadgeCheck,
    code: "Marquage CE",
    detail: "Directive Machines 2006/42/CE — autorisation de libre circulation dans l'UE.",
  },
  {
    icon: ShieldCheck,
    code: "EN 15194",
    detail: "Norme européenne EPAC : moteur ≤ 250 W nominal, assistance coupée à 25 km/h.",
  },
  {
    icon: FileCheck2,
    code: "EN ISO 4210",
    detail: "Sécurité des bicyclettes : cadre, freins, direction testés en laboratoire.",
  },
  {
    icon: BatteryCharging,
    code: "UN 38.3",
    detail: "Batteries lithium-ion certifiées transport + EN 50604-1 (véhicules légers).",
  },
  {
    icon: Recycle,
    code: "RoHS & WEEE",
    detail: "Sans substances dangereuses — recyclage des déchets électroniques financé.",
  },
  {
    icon: Gauge,
    code: "EPAC réglementaire",
    detail: "Classées « pédalier assisté », nos e-bikes roulent sur les pistes cyclables UE.",
  },
  {
    icon: RotateCcw,
    code: "Retours 14 jours",
    detail: "Droit de rétractation européen — retour gratuit dans toute l'Union.",
  },
  {
    icon: Truck,
    code: "Livraison UE",
    detail: "Expédition 48–72 h depuis notre entrepôt de Rotterdam, TVA 20 % incluse.",
  },
];

export function ComplianceSection() {
  return (
    <section
      id="conformite"
      className="scroll-mt-20 relative py-20 md:py-28 px-4 md:px-10 bg-[#060606] border-t border-white/10"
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
            04 — Conformité européenne
          </p>
          <h2 className="font-display uppercase text-volt-cream leading-[0.9] text-[clamp(2.6rem,6.5vw,5.5rem)] max-w-4xl">
            100% conforme.
            <br />
            Prêt à rouler dans l&apos;UE.
          </h2>
          <p className="mt-4 max-w-2xl text-sm md:text-base text-white/60 leading-relaxed">
            Chaque Volt est un EPAC au sens du règlement européen : moteur de
            250 W nominal maximum, assistance électriquement coupée à 25 km/h,
            marquage CE et documentation technique disponible. Garantie légale
            de 2 ans (Directive 1999/44/CE) sur l&apos;ensemble du continent.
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
              className="group bg-[#101010] border border-white/10 p-5 md:p-6 hover:shadow-[8px_8px_0_0_#FD454C] transition-shadow duration-300"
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
            style={{ background: "#FD454C" }}
          />
          <p className="font-display uppercase text-2xl md:text-3xl leading-tight shrink-0">
            Garantie légale
            <br />
            2 ans incluse.
          </p>
          <p className="text-sm text-volt-cream/75 leading-relaxed max-w-xl">
            Conformément à la Directive européenne 1999/44/CE, tous nos vélos et
            accessoires bénéficient de la garantie légale de conformité de 2 ans.
            Batteries couvertes 2 ans / 1 000 cycles de charge. Service
            après-vente en français, anglais et néerlandais.
          </p>
          <span className="md:ml-auto shrink-0 font-display uppercase tracking-widest text-volt-emerald text-lg">
            CE · EN 15194 · ISO 4210
          </span>
        </motion.div>
      </div>
    </section>
  );
}
