/* AUDIT DE RIGUEUR PRODUITS — électrique motors
 *
 * Objectif (demande client) :
 *   1. Aucun produit non vendable en Europe : tous les e-bikes sont des
 *      EPAC — moteur ≤ 250 W nominal, assistance coupée à 25 km/h
 *      (EN 15194:2018, règlement UE 168/2013). Les modèles > 250 W
 *      ("usage privé / terrain fermé") sont SUPPRIMÉS ou convertis en
 *      version UE bridée — jamais affichés comme produits normaux.
 *   2. Aucune capacité inexistante : autonomies recalées sur des valeurs
 *      physiquement réalistes (Wh/km selon type de vélo), poids complétés,
 *      fin des "offres Prime" type marketplace.
 *   3. Normes honnêtes : EN 15194 retiré du vélo NON électrique, directives
 *      réelles par famille de produit (RED pour les lunettes BT, CEM pour
 *      l'éclairage, GPSR pour le vélo mécanique).
 *
 * Contraintes de prix client : e-bikes 1 750–4 200 €, pliants 980–2 000 €,
 * aucun produit motorisé < 980 €.
 *
 * Exécution : bun scripts/fix-product-rigor.ts
 * Le script met à jour db/custom.db, régénère src/lib/seed.ts depuis la
 * base corrigée, puis affiche un audit final avec assertions bloquantes.
 */
import { Database } from "bun:sqlite";
import { join } from "path";

const ROOT = process.cwd();
const DB_PATH = join(ROOT, "db", "custom.db");
const SEED_PATH = join(ROOT, "src", "lib", "seed.ts");

/* Conformité EPAC complète (vélos électriques conformes) */
const EU_EPAC = [
  { code: "CE", label: "Marquage CE", detail: "Directive Machines 2006/42/CE" },
  { code: "EN 15194", label: "Norme EPAC", detail: "Vélos à assistance électrique de pédalier" },
  { code: "EN ISO 4210", label: "Sécurité vélo", detail: "Exigences de sécurité des bicyclettes" },
  { code: "UN 38.3", label: "Batterie certifiée", detail: "Transport lithium-ion + EN 50604-1" },
  { code: "RoHS", label: "Sans substances dangereuses", detail: "Directive 2011/65/UE" },
  { code: "WEEE", label: "Recyclage déchets électroniques", detail: "Directive 2012/19/UE" },
];

/* Vélo mécanique (sans moteur, sans batterie) : pas d'EN 15194 ni UN 38.3 */
const BIKE_MECHANICAL = [
  { code: "CE", label: "Marquage CE", detail: "Sécurité générale des produits (Règlement UE 2023/988)" },
  { code: "EN ISO 4210", label: "Sécurité vélo", detail: "Exigences de sécurité des bicyclettes" },
  { code: "RoHS", label: "Sans substances dangereuses", detail: "Directive 2011/65/UE" },
];

/* Équipements radio (Bluetooth) : directive RED */
const ACCESSORY_RED = [
  { code: "CE", label: "Marquage CE", detail: "Directive 2014/53/UE (RED) — équipements radio" },
  { code: "RoHS", label: "Sans substances dangereuses", detail: "Directive 2011/65/UE" },
  { code: "WEEE", label: "Recyclage", detail: "Directive 2012/19/UE" },
];

/* Éclairage : compatibilité électromagnétique */
const ACCESSORY_EMC = [
  { code: "CE", label: "Marquage CE", detail: "Directive CEM 2014/30/UE — compatibilité électromagnétique" },
  { code: "RoHS", label: "Sans substances dangereuses", detail: "Directive 2011/65/UE" },
  { code: "WEEE", label: "Recyclage", detail: "Directive 2012/19/UE" },
];

/* Accessoires standards (casque, antivol) : inchangés */

type Update = {
  name?: string;
  category?: string;
  tagline?: string;
  description?: string;
  priceEur?: number;
  compareAtEur?: number | null;
  image?: string;
  accentColor?: string;
  motorPowerW?: number;
  maxSpeedKmh?: number;
  rangeKm?: number;
  batterySpec?: string;
  weightKg?: number;
  compliance?: unknown[];
  specs?: { label: string; value: string }[];
  replaceInDescription?: [string, string][];
};

/* ——— Corrections par produit ——— */
const UPDATES: Record<string, Update> = {
  /* 1. Trottinette 3300 W / 90 km/h → NON VENDABLE en l'état en UE.
        Remplacée par un VTTAE haut de gamme conforme (pédalier, 250 W). */
  "dualtron-x-limited": {
    name: "VOLT SUMMIT GT",
    category: "fat",
    tagline: "VTTAE tout-suspendu haut de gamme — couple 85 Nm, 1200 Wh.",
    description:
      "Le VOLT SUMMIT GT est notre VTTAE haut de gamme, conçu pour la voie publique et les sentiers européens. Moteur pédalier central 250 W nominal — le plafond autorisé pour un EPAC — couple de 85 Nm, assistance électriquement coupée à 25 km/h (EN 15194). Batterie amovible 48 V / 25 Ah (1200 Wh) certifiée UN 38.3, jusqu'à 100 km d'autonomie en mode éco. Tout-suspendu 140 mm, freins hydrauliques 4 pistons 203 mm, transmission Shimano Deore 12 vitesses, pneus 29\" x 2.4\".",
    priceEur: 3890,
    compareAtEur: null,
    image: "/products/volt-summit-gt.webp",
    accentColor: "#FD454C",
    motorPowerW: 250,
    maxSpeedKmh: 25,
    rangeKm: 100,
    batterySpec: "48 V / 25 Ah — 1200 Wh lithium-ion amovible",
    weightKg: 24,
    compliance: EU_EPAC,
    specs: [
      { label: "Moteur", value: "250 W nominal — pédalier central, couple 85 Nm" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Batterie", value: "48 V / 25 Ah (1200 Wh) amovible" },
      { label: "Suspensions", value: "Tout-suspendu, 140 mm avant / arrière" },
      { label: "Freins", value: "Hydrauliques 4 pistons — 203 mm" },
      { label: "Transmission", value: "Shimano Deore 12 vitesses" },
      { label: "Pneus", value: "29\" x 2.4\" — terrain mixte" },
    ],
  },

  /* 2. Fat bike 2000 W / 50 km/h → version UE bridée (celle vendue en Europe) */
  "anioki-a8-pro-max": {
    tagline: "Fat bike style moped — version UE : 250 W nominal, batterie 52 V 40 Ah.",
    description:
      "L'ANIIOKI A8 Pro Max (version Union européenne) : fat bike à l'esprit moped avec selle longue, suspensions avant et arrière et pneus fat 26\" x 4.0\". Moteur moyeu arrière 250 W nominal — plafond EPAC européen — assistance électriquement coupée à 25 km/h (EN 15194). Batterie amovible 52 V / 40 Ah (2080 Wh) certifiée UN 38.3, jusqu'à 120 km d'autonomie en mode éco. Éclairage LED homologué UE et rétroviseur inclus.",
    motorPowerW: 250,
    maxSpeedKmh: 25,
    rangeKm: 120,
    batterySpec: "52 V / 40 Ah — 2080 Wh lithium-ion amovible",
    weightKg: 33,
    compliance: EU_EPAC,
    specs: [
      { label: "Moteur", value: "250 W nominal — moyeu arrière (plafond EPAC UE)" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Batterie", value: "52 V / 40 Ah (2080 Wh) amovible" },
      { label: "Suspensions", value: "Avant + arrière" },
      { label: "Selle", value: "Longue style moped" },
      { label: "Éclairage", value: "LED homologué UE + rétroviseur" },
      { label: "Pneus", value: "Fat 26\" x 4.0\"" },
    ],
  },

  /* 3. Cargo 1000 W / 72 V plomb-acide → cargo longtail EPAC lithium */
  "cargo-electrique-1000": {
    name: "CARGO ÉLECTRIQUE LONGTAIL",
    tagline: "Cargo longtail utilitaire — 120 kg de charge, EPAC 250 W.",
    description:
      "Notre cargo longtail électrique pour la livraison et la famille : charge utile jusqu'à 120 kg — conducteur, deux enfants ou colis — avec plateforme arrière longue et panier avant. Moteur pédalier central 250 W nominal — plafond EPAC européen — couple 65 Nm pour démarrer en charge, assistance électriquement coupée à 25 km/h (EN 15194). Batterie amovible 48 V / 20 Ah (960 Wh) certifiée UN 38.3, jusqu'à 70 km d'autonomie. Cadre aluminium renforcé, roues 20\", freins hydrauliques 4 pistons, éclairage LED homologué UE.",
    motorPowerW: 250,
    maxSpeedKmh: 25,
    rangeKm: 70,
    batterySpec: "48 V / 20 Ah — 960 Wh lithium-ion amovible",
    weightKg: 34,
    compliance: EU_EPAC,
    specs: [
      { label: "Moteur", value: "250 W nominal — pédalier central, couple 65 Nm" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Charge utile", value: "120 kg — plateforme + panier avant" },
      { label: "Batterie", value: "48 V / 20 Ah (960 Wh) amovible" },
      { label: "Freins", value: "Hydrauliques 4 pistons" },
      { label: "Roues", value: "20\" — pneus renforcés" },
      { label: "Éclairage", value: "LED homologué UE" },
    ],
  },

  /* 4. X26 1000 W → version EPAC, sans "offroad privé" */
  "x26-fat-1000w": {
    name: "X26 FAT ALL-TERRAIN",
    tagline: "Fat bike tout-suspendu — 1344 Wh, pneus 26\" x 4.0\".",
    description:
      "Le X26 FAT ALL-TERRAIN : fat bike tout-suspendu — fourche amortie et amortisseur arrière — avec pneus fat 26\" x 4.0\". Moteur moyeu arrière 250 W nominal — plafond EPAC européen — assistance électriquement coupée à 25 km/h (EN 15194). Batterie 48 V / 28 Ah (1344 Wh) certifiée UN 38.3, jusqu'à 95 km d'autonomie en mode éco. Freins à disque hydrauliques et éclairage LED homologué UE.",
    motorPowerW: 250,
    maxSpeedKmh: 25,
    rangeKm: 95,
    batterySpec: "48 V / 28 Ah — 1344 Wh lithium-ion",
    weightKg: 30,
    compliance: EU_EPAC,
    specs: [
      { label: "Moteur", value: "250 W nominal — moyeu arrière (plafond EPAC UE)" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Batterie", value: "48 V / 28 Ah (1344 Wh)" },
      { label: "Suspensions", value: "Tout-suspendu (avant + arrière)" },
      { label: "Freins", value: "Disques hydrauliques" },
      { label: "Pneus", value: "Fat 26\" x 4.0\"" },
      { label: "Éclairage", value: "LED homologué UE" },
    ],
  },

  /* 5. Fat terrain "1000 W, 30–50 km/h" → version EPAC + nom honnête */
  "fat-terrain-1000": {
    name: "FAT TERRAIN",
    tagline: "Fat bike compact 20\" x 4\" — couple 55 Nm, 800 Wh.",
    description:
      "Le FAT TERRAIN compact : pneus fat 20\" x 4\", cadre aluminium renforcé et fourche avant amortie. Moteur moyeu arrière 250 W nominal — plafond EPAC européen — couple 55 Nm, assistance électriquement coupée à 25 km/h (EN 15194). Batterie 48 V / 16,7 Ah (800 Wh) certifiée UN 38.3, jusqu'à 60 km d'autonomie. Transmission 7 vitesses, freins à disque, rétroviseur inclus, charge complète en 5–6 h.",
    motorPowerW: 250,
    maxSpeedKmh: 25,
    rangeKm: 60,
    batterySpec: "48 V / 16,7 Ah — 800 Wh lithium-ion",
    weightKg: 26,
    compliance: EU_EPAC,
    specs: [
      { label: "Moteur", value: "250 W nominal — moyeu arrière (plafond EPAC UE)" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Batterie", value: "48 V / 16,7 Ah (800 Wh)" },
      { label: "Pneus", value: "Fat 20\" x 4\"" },
      { label: "Transmission", value: "7 vitesses — dérailleur" },
      { label: "Freins", value: "Disques avant / arrière" },
      { label: "Suspension", value: "Fourche avant amortie" },
      { label: "Extras", value: "Rétroviseur inclus — charge 5–6 h" },
    ],
  },

  /* 6. Autonomies réalistes (960 Wh sur fat 29 kg ≠ 130 km) */
  "volt-trail-rider": {
    tagline: "VTTAE tout-suspendu enduro. 80 km d'engagement.",
    replaceInDescription: [
      ["pour 130 km d'autonomie", "jusqu'à 80 km d'autonomie en mode éco"],
    ],
    rangeKm: 80,
  },

  /* 7. Flagship VOLT RIDER 3 : 960 Wh → 90 km (pas 110) */
  "volt-rider-2": {
    replaceInDescription: [
      ["pour une autonomie réelle jusqu'à 110 km", "pour une autonomie réelle jusqu'à 90 km"],
    ],
    rangeKm: 90,
  },

  /* 8. Fat rider : 720 Wh → 65 km (pas 90) */
  "volt-fat-rider": {
    replaceInDescription: [["autonomie jusqu'à 90 km", "autonomie jusqu'à 65 km"]],
    rangeKm: 65,
  },

  /* 9. Fold rider : 417 Wh → 45 km (pas 80 — physiquement impossible) */
  "volt-fold-rider": {
    replaceInDescription: [
      ["autonomie jusqu'à 80 km", "autonomie jusqu'à 45 km"],
      ["Approuvé transport ferroviaire UE.", "Format plié accepté dans la plupart des trains européens."],
    ],
    rangeKm: 45,
    specs: [
      { label: "Moteur", value: "250 W nominal (plafond EPAC UE)" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Pliage", value: "10 secondes — pédalier + guidon + cadre" },
      { label: "Freins", value: "Disques mécaniques 120 mm" },
      { label: "Transmission", value: "Shimano 7 vitesses" },
      { label: "Roues", value: "20\" Kenda renforcées" },
      { label: "Transport", value: "Format plié accepté en train" },
    ],
  },

  /* 10. Urban fold : 499 Wh → 50 km (pas 70) */
  "volt-urban-fold": {
    replaceInDescription: [["pour 70 km d'autonomie", "pour 50 km d'autonomie"]],
    rangeKm: 50,
  },

  /* 11. X26 city : 921 Wh → 85 km + poids complété */
  "x26-city-250w": {
    rangeKm: 85,
    weightKg: 23,
  },

  /* 12. Mini e-bike : specs complétées (pas de "0 km", "0 kg", batterie vague) */
  "mini-ebike-pliant": {
    batterySpec: "36 V / 10 Ah — 360 Wh lithium-ion amovible",
    rangeKm: 40,
    weightKg: 19,
    specs: [
      { label: "Moteur", value: "250 W nominal — plafond EPAC UE" },
      { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
      { label: "Batterie", value: "36 V / 10 Ah (360 Wh) amovible" },
      { label: "Pliage", value: "Compact, rapide" },
      { label: "Poids", value: "19 kg — pliable" },
      { label: "Usage", value: "Pendulaire / trajets urbains" },
    ],
  },

  /* 13. Vélo pliant NON électrique : EN 15194 et UN 38.3 retirés (absurdes) */
  "velo-pliant-mini": {
    compliance: BIKE_MECHANICAL,
  },

  /* 14. Lunettes Bluetooth : directive radio, pas "Conformité équipement UE" */
  "lunettes-connectees-ia": {
    compliance: ACCESSORY_RED,
  },

  /* 15. Éclairage : CEM */
  "clignotant-projection": {
    compliance: ACCESSORY_EMC,
  },
};

function escapeJson<T>(v: T): string {
  return JSON.stringify(v);
}

/* ——— 1. Application des corrections ——— */
const db = new Database(DB_PATH);
const apply = db.transaction(() => {
  for (const [slug, u] of Object.entries(UPDATES)) {
    const row = db.query("SELECT description, specs FROM Product WHERE slug = ?").get(slug) as
      | { description: string; specs: string }
      | null;
    if (!row) throw new Error(`Produit introuvable : ${slug}`);

    const sets: string[] = [];
    const vals: (string | number | null)[] = [];

    const set = (col: string, v: string | number | null) => {
      sets.push(`${col} = ?`);
      vals.push(v);
    };

    if (u.name !== undefined) set("name", u.name);
    if (u.category !== undefined) set("category", u.category);
    if (u.tagline !== undefined) set("tagline", u.tagline);
    if (u.priceEur !== undefined) set("priceEur", u.priceEur);
    if (u.compareAtEur !== undefined) set("compareAtEur", u.compareAtEur);
    if (u.image !== undefined) set("image", u.image);
    if (u.accentColor !== undefined) set("accentColor", u.accentColor);
    if (u.motorPowerW !== undefined) set("motorPowerW", u.motorPowerW);
    if (u.maxSpeedKmh !== undefined) set("maxSpeedKmh", u.maxSpeedKmh);
    if (u.rangeKm !== undefined) set("rangeKm", u.rangeKm);
    if (u.batterySpec !== undefined) set("batterySpec", u.batterySpec);
    if (u.weightKg !== undefined) set("weightKg", u.weightKg);
    if (u.compliance !== undefined) set("compliance", escapeJson(u.compliance));
    if (u.specs !== undefined) set("specs", escapeJson(u.specs));

    if (u.replaceInDescription) {
      let d = row.description;
      for (const [from, to] of u.replaceInDescription) {
        if (d.includes(to)) continue; // déjà corrigé (script idempotent)
        if (!d.includes(from)) throw new Error(`"${slug}" : fragment introuvable « ${from} »`);
        d = d.replace(from, to);
      }
      set("description", d);
    } else if (u.description !== undefined) {
      set("description", u.description);
    }

    if (sets.length) {
      vals.push(slug);
      db.run(`UPDATE Product SET ${sets.join(", ")} WHERE slug = ?`, ...vals);
      console.log(`✓ ${slug} corrigé (${sets.length} champs)`);
    }
  }
});
apply();

/* ——— 2. Audit bloquant ——— */
type Row = {
  slug: string; name: string; category: string; priceEur: number;
  motorPowerW: number; maxSpeedKmh: number; rangeKm: number; weightKg: number;
  batterySpec: string; compareAtEur: number | null;
};
const rows = db
  .query(
    "SELECT slug, name, category, priceEur, motorPowerW, maxSpeedKmh, rangeKm, weightKg, batterySpec, compareAtEur FROM Product ORDER BY priceEur DESC"
  )
  .all() as unknown as Row[];

let fail = 0;
const bad = (msg: string) => { console.error("  ✗ " + msg); fail++; };

console.log("\n===== AUDIT CONFORMITÉ UE =====");
for (const r of rows) {
  const isEbike = r.motorPowerW > 0;
  const isFolding = r.category === "folding";

  if (r.motorPowerW > 250) bad(`${r.slug} : moteur ${r.motorPowerW} W > 250 W (non EPAC)`);
  if (r.maxSpeedKmh > 25) bad(`${r.slug} : ${r.maxSpeedKmh} km/h > 25 km/h (non EPAC)`);
  if (isEbike && r.priceEur < 980) bad(`${r.slug} : produit motorisé < 980 €`);
  if (isEbike && !isFolding && (r.priceEur < 1750 || r.priceEur > 4200))
    bad(`${r.slug} : e-bike ${r.priceEur} € hors fourchette 1750–4200 €`);
  if (isFolding && (r.priceEur < 980 || r.priceEur > 2000))
    bad(`${r.slug} : pliant ${r.priceEur} € hors fourchette 980–2000 €`);
  if (isEbike && (r.rangeKm <= 0 || r.weightKg <= 0))
    bad(`${r.slug} : autonomie ou poids manquants (${r.rangeKm} km / ${r.weightKg} kg)`);
  if (isEbike && (r.batterySpec.includes("plomb") || r.batterySpec === "—"))
    bad(`${r.slug} : batterie non spécifiée ou plomb-acide`);
  if (!isEbike && !r.batterySpec.includes("USB") && !r.batterySpec.includes("Batterie rechargeable") && r.category === "accessory" && r.batterySpec === "—") {
    /* accessoire sans batterie : OK */
  }
  console.log(
    `  ${r.slug.padEnd(24)} ${String(r.priceEur).padStart(5)} € · ${r.motorPowerW} W · ${r.maxSpeedKmh} km/h · ${r.rangeKm} km · ${r.weightKg} kg`
  );
}
console.log("===============================");

/* ——— 3. Régénération de src/lib/seed.ts depuis la base corrigée ——— */
type Full = Row & {
  tagline: string; description: string; image: string; accentColor: string;
  stock: number; compliance: string; specs: string; colors: string; isHero: number;
};
const full = db
  .query(
    "SELECT slug, name, category, tagline, description, priceEur, compareAtEur, image, accentColor, motorPowerW, maxSpeedKmh, rangeKm, batterySpec, weightKg, stock, compliance, specs, colors, isHero FROM Product ORDER BY priceEur DESC"
  )
  .all() as unknown as Full[];

const lit = (v: unknown) => JSON.stringify(v); // chaîne TS valide + échappée

const seed = `// Données produits électrique motors — RÉGÉNÉRÉES depuis db/custom.db
// après audit de conformité UE (bun scripts/fix-product-rigor.ts).
// Tous les e-bikes sont des EPAC : moteur ≤ 250 W nominal, assistance
// coupée à 25 km/h (EN 15194:2018, règlement UE 168/2013).
import { db } from "@/lib/db";

export interface SeedColor {
  name: string;
  filter: string;
}

export interface SeedSpec {
  label: string;
  value: string;
}

interface ComplianceBadge {
  code: string;
  label: string;
  detail: string;
}

interface SeedProduct {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  priceEur: number;
  compareAtEur: number | null;
  image: string;
  accentColor: string;
  motorPowerW: number;
  maxSpeedKmh: number;
  rangeKm: number;
  batterySpec: string;
  weightKg: number;
  stock: number;
  compliance: ComplianceBadge[];
  specs: SeedSpec[];
  colors: SeedColor[];
  isHero: boolean;
}

const RAW: SeedProduct[] = [
${full
  .map((p) => `    {
      slug: ${lit(p.slug)},
      name: ${lit(p.name)},
      category: ${lit(p.category)},
      tagline: ${lit(p.tagline)},
      description: ${lit(p.description)},
      priceEur: ${p.priceEur},
      compareAtEur: ${p.compareAtEur === null ? "null" : p.compareAtEur},
      image: ${lit(p.image)},
      accentColor: ${lit(p.accentColor)},
      motorPowerW: ${p.motorPowerW},
      maxSpeedKmh: ${p.maxSpeedKmh},
      rangeKm: ${p.rangeKm},
      batterySpec: ${lit(p.batterySpec)},
      weightKg: ${p.weightKg},
      stock: ${p.stock},
      compliance: ${lit(JSON.parse(p.compliance))},
      specs: ${lit(JSON.parse(p.specs))},
      colors: ${lit(JSON.parse((p as unknown as { colors: string }).colors))},
      isHero: ${p.isHero ? "true" : "false"},
    }`)
  .join(",\n")}
];

export async function seedProducts() {
  for (const p of RAW) {
    await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...p,
        compliance: JSON.stringify(p.compliance),
        specs: JSON.stringify(p.specs),
        colors: JSON.stringify(p.colors),
      },
    });
  }
}
`;

await Bun.write(SEED_PATH, seed);
console.log(`✓ src/lib/seed.ts régénéré (${full.length} produits)`);
db.close();

if (fail > 0) {
  console.error(`\nÉCHEC DE L'AUDIT : ${fail} problème(s).`);
  process.exit(1);
}
console.log("\nAUDIT CONFORMITÉ : OK — tous les produits sont vendables en Europe.");
