"use client";

import { LogoMark } from "./logo-mark";

const COLUMNS = [
  {
    title: "Boutique",
    links: ["Fat Bikes", "VTTAE", "Vélos pliants", "Accessoires", "Cartes cadeaux"],
  },
  {
    title: "Aide",
    links: [
      "Livraison & retours",
      "Garantie 2 ans",
      "FAQ",
      "Guides & manuels",
      "Nous contacter",
    ],
  },
  {
    title: "Entreprise",
    links: ["À propos", "Durabilité", "Revendeurs", "Presse", "Carrières"],
  },
];

export function SiteFooter() {
  return (
    <footer
      data-scene="footer"
      className="relative z-10 mt-auto bg-transparent border-t border-white/10 text-volt-cream"
    >
      <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-14 md:py-20 grid grid-cols-2 md:grid-cols-5 gap-10">
        {/* Marque */}
        <div className="col-span-2 md:col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <LogoMark className="h-9 w-auto" />
            <p className="font-display uppercase text-2xl md:text-3xl leading-[0.9]">
              Électrique<span className="text-[#F70211]">Motors</span>
            </p>
          </div>
          <p className="mt-4 text-xs text-volt-cream/60 leading-relaxed max-w-xs">
            Électrique Motors B.V. — Rotterdam, Pays-Bas. Conception et distribution
            de vélos à assistance électrique pour le marché européen.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-volt-emerald mb-4">
              {col.title}
            </h3>
            <ul className="space-y-2.5">
              {col.links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-[13px] text-volt-cream/65 hover:text-volt-cream transition-colors"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-volt-cream/10">
        <div className="max-w-[1400px] mx-auto px-4 md:px-10 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-volt-cream/50 order-2 md:order-1 text-center md:text-left">
            © 2025 Électrique Motors · Prix TTC (TVA 20 % incluse) · CGV · Mentions légales ·
            Confidentialité · Cookies
          </p>
          <p className="flex items-center gap-2 text-[11px] font-semibold text-volt-cream/70 order-1 md:order-2">
            <span className="h-2 w-2 rounded-full bg-volt-emerald animate-pulse" />
            Livraison Europe 48–72 h
          </p>
        </div>
      </div>
    </footer>
  );
}
