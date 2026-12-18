"use client";

const ITEMS = [
  "ASSISTANCE 25 KM/H",
  "MOTEUR 250 W",
  "GARANTIE 2 ANS",
  "TVA INCLUSE",
  "LIVRAISON EUROPE",
  "RETOURS 14 JOURS",
  "PRIX TTC",
  "SANS PERMIS NI IMMATRICULATION",
];

export function MarqueeStrip() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full overflow-hidden bg-volt-emerald py-3 border-y border-volt-ink/10"
    >
      <div className="volt-marquee-track flex w-max items-center gap-8 whitespace-nowrap">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8">
            {row.map((item, i) => (
              <span
                key={`${half}-${i}`}
                className="flex items-center gap-8 font-display text-sm md:text-base tracking-[0.12em] text-volt-cream"
              >
                {item}
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                  <path
                    d="M4 12 L10 19 L20 5"
                    stroke="#2B2A28"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
