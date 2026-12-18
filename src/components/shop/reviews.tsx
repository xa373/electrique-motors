"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Quote, Star } from "lucide-react";

/* ================================================================== */
/* SECTION 05 — AVIS CLIENTS (remplace l'ancienne section conformité,  */
/* dont les mentions clés restent dans le footer et la navigation).    */
/* Fond transparent : la PerspectiveScene continue derrière (le sol    */
/* repasse progressivement au noir intense sur cette section).        */
/* ================================================================== */

const RATING = 4.8;
const COUNT = "1 248";
const BARS = [
  { stars: 5, pct: 82 },
  { stars: 4, pct: 12 },
  { stars: 3, pct: 4 },
  { stars: 2, pct: 1 },
  { stars: 1, pct: 1 },
];

type Review = {
  name: string;
  city: string;
  date: string;
  stars: number;
  product: string;
  text: string;
};

const REVIEWS: Review[] = [
  {
    name: "Karim B.",
    city: "Lyon",
    date: "Décembre 2025",
    stars: 5,
    product: "Volt Rider 3",
    text: "Livré en trois jours, monté en vingt minutes. Le pédalier 250 W et son couple généreux avalent les côtes des monts d'Or sans broncher, et l'autonomie tient largement les 90 km annoncés en mode éco. Le cadre vert sauge fait son effet à chaque sortie.",
  },
  {
    name: "Sophie M.",
    city: "Bruxelles",
    date: "Novembre 2025",
    stars: 5,
    product: "Volt Urban Fold",
    text: "Je plie le vélo dans le coffre et dans le couloir de l'immeuble sans forcer. Parfait pour mon trajet gare-bureau. Le service client a répondu en néerlandais et en français le jour même, très pro.",
  },
  {
    name: "Thomas R.",
    city: "Rotterdam",
    date: "Décembre 2025",
    stars: 5,
    product: "ENGWE X26",
    text: "Testé toute la semaine sur la plage et les dunes : les pneus fat 26 pouces accrochent incroyablement sur le sable. Freins puissants, pliage rapide pour le coffre, et l'assistance à 25 km/h ne gâche rien au plaisir.",
  },
  {
    name: "Amina D.",
    city: "Paris",
    date: "Octobre 2025",
    stars: 4,
    product: "Cargo Électrique Longtail",
    text: "Deux enfants à l'arrière et les courses devant, rien ne bouge. Il faut une semaine pour prendre le rythme au démarrage, mais ensuite on ne peut plus s'en passer. Prix TTC sans surprise, facture propre.",
  },
  {
    name: "Luc F.",
    city: "Genève",
    date: "Novembre 2025",
    stars: 5,
    product: "Volt Trail Rider",
    text: "Le meilleur rapport poids/puissance de la gamme. Sorties en forêt chaque week-end depuis trois mois, zéro panne, la peinture ne prend pas une rayure. Notice en français et facture fournies sans les demander.",
  },
  {
    name: "Nadia K.",
    city: "Lille",
    date: "Décembre 2025",
    stars: 5,
    product: "Volt Rider 3",
    text: "C'est mon cadeau de Noël qui m'a servi avant Noël ! La selle large change tout pour les longues balades, et même à 25 km/h assistance coupée, le moteur reste silencieux. Recharge complète en une nuit.",
  },
  {
    name: "Pierre V.",
    city: "Anvers",
    date: "Septembre 2025",
    stars: 4,
    product: "Volt Fold Rider",
    text: "Pliant vraiment compact pour le train quotidien. J'aurais aimé une petite selle de rechange incluse, mais la qualité de l'assemblage est au niveau, et le retour 14 jours a été testé sans souci.",
  },
  {
    name: "Elena G.",
    city: "Marseille",
    date: "Décembre 2025",
    stars: 5,
    product: "Mini E-Bike Pliant",
    text: "Acheté pour les trajets campus, adopté par toute la fratrie. Se glisse sous un bureau, se recharge partout. Livraison en 48 h comme promis, suivi de colis nickel du début à la fin.",
  },
];

function Stars({ n, size = "h-3.5 w-3.5" }: { n: number; size?: string }) {
  return (
    <span
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${n} sur 5 étoiles`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`${size} ${i < n ? "fill-[#F70211] text-[#F70211]" : "fill-white/10 text-white/15"}`}
        />
      ))}
    </span>
  );
}

export function ReviewsSection() {
  return (
    <section
      id="avis"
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
            05 — Avis clients
          </p>
          <h2 className="font-display uppercase text-volt-cream leading-[0.9] text-[clamp(2.6rem,6.5vw,5.5rem)] max-w-4xl">
            Ils roulent,
            <br />
            ils racontent.
          </h2>
          <p className="mt-4 max-w-2xl text-sm md:text-base text-white/60 leading-relaxed">
            Des milliers de trajets à travers l&apos;Europe, du canal
            rotterdamois aux collines lyonnaises. Voici ce que nos clients
            racontent après plusieurs mois de route.
          </p>
        </motion.div>

        {/* Note globale + répartition */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className="mb-8 md:mb-10 relative overflow-hidden bg-[#101010] border border-white/10 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6 md:gap-12"
        >
          <div className="flex items-center gap-5 shrink-0">
            <p className="font-display text-6xl md:text-7xl leading-none text-volt-cream">
              {RATING.toString().replace(".", ",")}
            </p>
            <div>
              <Stars n={5} size="h-4.5 w-4.5" />
              <p className="mt-1.5 text-xs text-white/55">
                Basé sur {COUNT} avis vérifiés
              </p>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-5 gap-x-4 md:max-w-md md:ml-auto">
            {BARS.map((b) => (
              <div key={b.stars} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-bold text-white/70">{b.stars}★</span>
                <div className="h-1.5 w-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${b.pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
                    className="h-full bg-[#F70211]"
                  />
                </div>
                <span className="text-[10px] text-white/45">{b.pct}&nbsp;%</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Grille des avis */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {REVIEWS.map((r, i) => (
            <motion.figure
              key={`${r.name}-${r.product}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 4) * 0.07, type: "spring", stiffness: 100, damping: 18 }}
              whileHover={{ y: -6, transition: { type: "spring", stiffness: 300 } }}
              className="group relative bg-[#101010] border border-white/10 p-5 md:p-6 hover:shadow-[8px_8px_0_0_#F70211] transition-shadow duration-300 flex flex-col"
            >
              <Quote
                className="absolute right-4 top-4 h-6 w-6 text-white/8 group-hover:text-[#F70211]/25 transition-colors"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2 mb-3">
                <Stars n={r.stars} />
                <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                  <BadgeCheck className="h-3.5 w-3.5 text-volt-emerald" />
                  Achat vérifié
                </span>
              </div>
              <blockquote className="text-[13px] leading-relaxed text-white/70 flex-1">
                « {r.text} »
              </blockquote>
              <figcaption className="mt-4 pt-4 border-t border-white/10">
                <p className="font-display uppercase text-sm tracking-wide text-volt-cream">
                  {r.name} <span className="text-white/40 font-sans lowercase font-normal">— {r.city}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-white/45">
                  {r.product} · {r.date}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
