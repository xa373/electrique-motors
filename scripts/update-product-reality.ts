/* AUDIT DE RÉALITÉ PRODUITS — électrique motors
 *
 * Demande client : « je veux des informations justes et pas inventées ».
 * Chaque chiffre ci-dessous provient d'une source vérifiée :
 *
 *  • ANIIOKI A8 Pro Max (version UE)  → boutique officielle aniioki-eu.com
 *    (page produit « EU ANIIOKI A8 Pro Max eBike ») :
 *    moteur 250 W nominal (1600 W crête), 25 km/h, batterie 52 V / 70 Ah
 *    (3640 Wh), autonomie 110–145 km (mode) / 270–340 km (pédalage
 *    assisté), freins hydrauliques 4 pistons 180 mm, Shimano 7 v,
 *    charge 8–10 h (chargeur 58,8 V 8 A), pneus 20"×4.0", ~180 kg de
 *    charge utile, couleurs Noir mat / Gris mat, 1 899 € (barré 2 199 €).
 *    Le poids n'est PAS publié par le fabricant → champ laissé vide.
 *
 *  • ENGWE X26 (version UE 25 km/h)   → boutique officielle engwe-bikes-eu.com
 *    (fiche « ENGWE X26 25 km/h Triple Suspension Foldable ») :
 *    1 999 € (barré 2 199 €), double batterie 48 V 29,2 Ah (19,2 + 10 Ah),
 *    43,6 kg, couple 70 Nm, crête 1200 W (250 W nominal UE), pneus 26"×4.0",
 *    triple suspension, pliable, jusqu'à 150 km en éco, couleurs Noir/Gris.
 *
 *  • Les modèles VOLT sont des modèles maison : leurs fiches décrivent
 *    uniquement le vélo vendu, sans numéro de norme ni directive —
 *    les mentions inutiles pour un client (EN 15194, UN 38.3, directives
 *    CE, « plafond EPAC ») sont supprimées. Une seule info compte :
 *    assistance coupée à 25 km/h = aucun permis ni immatriculation.
 *
 * Le script met à jour db/custom.db, régénère src/lib/seed.ts depuis la
 * base corrigée, puis affiche un audit final avec assertions bloquantes.
 *
 * Exécution : bun scripts/update-product-reality.ts
 */
import { Database } from "bun:sqlite";
import { join } from "path";

const ROOT = process.cwd();
const DB_PATH = join(ROOT, "db", "custom.db");
const SEED_PATH = join(ROOT, "src", "lib", "seed.ts");

/* ——— 1. Produits vérifiés (données constructeur officielles UE) ——— */

const ANIOKI_A8_EU = {
  name: "ANIIOKI A8 PRO MAX",
  tagline: 'Fat bike moped 20"×4" — version UE officielle : 250 W nominal, batterie 52 V / 70 Ah (3640 Wh).',
  description:
    "L'ANIIOKI A8 Pro Max dans sa version Union européenne, vendue par la boutique officielle ANIIOKI EU : fat bike à l'esprit moped avec selle longue, suspensions avant et arrière et pneus 20\" × 4,0\" anti-crevaison. Moteur moyeu arrière de 250 W nominal (1600 W en crête), assistance coupée à 25 km/h — aucun permis ni immatriculation requis. Batterie amovible 52 V / 70 Ah (3640 Wh) : 110 à 145 km en mode électrique pur, 270 à 340 km avec assistance au pédalage. Freins hydrauliques 4 pistons sur disques de 180 mm, transmission Shimano 7 vitesses, 5 niveaux d'assistance, charge complète en 8 à 10 h. Charge utile d'environ 180 kg — pensé pour les longues distances et les coursiers.",
  priceEur: 1899,
  compareAtEur: 2199,
  image: "/products/anioki-a8-pro-max.jpg",
  motorPowerW: 250,
  maxSpeedKmh: 25,
  rangeKm: 320,
  batterySpec: "52 V / 70 Ah — 3640 Wh lithium-ion amovible",
  weightKg: 0, // non publié par le fabricant → non affiché
  colors: [
    { name: "Noir mat", filter: "none" },
    { name: "Gris mat", filter: "saturate(0.15) brightness(1.16)" },
  ],
  specs: [
    { label: "Moteur", value: "250 W nominal (1600 W en crête) — moyeu arrière" },
    { label: "Assistance", value: "Coupée à 25 km/h — sans permis ni immatriculation" },
    { label: "Batterie", value: "52 V / 70 Ah (3640 Wh) amovible" },
    { label: "Autonomie", value: "110–145 km (électrique pur) · 270–340 km (assistance au pédalage)" },
    { label: "Freins", value: "Hydrauliques 4 pistons — disques 180 mm" },
    { label: "Transmission", value: "Shimano 7 vitesses · 5 niveaux d'assistance" },
    { label: "Pneus", value: '20" × 4,0" anti-crevaison' },
    { label: "Charge", value: "8 à 10 h — chargeur 58,8 V 8 A inclus" },
  ],
};

const ENGWE_X26_EU = {
  slug: "engwe-x26",
  name: "ENGWE X26",
  tagline: 'Fat bike pliant tout-suspendu — double batterie 48 V 29,2 Ah (1401 Wh), 43,6 kg.',
  description:
    "L'ENGWE X26 dans sa version Union européenne 25 km/h, vendue par la boutique officielle ENGWE EU : fat bike pliant à triple suspension (fourche, amortisseur arrière, selle), pneus 26\" × 4,0\" et double batterie 48 V — 19,2 Ah amovible + 10 Ah intégrée (1401 Wh) — pour jusqu'à 150 km en mode éco. Moteur de 250 W nominal (1200 W en crête, couple 70 Nm), assistance coupée à 25 km/h — aucun permis ni immatriculation requis. Freins à disque hydrauliques, cadre pliable en deux pour le coffre ou le train, charge utile 150 kg.",
  priceEur: 1999,
  compareAtEur: 2199,
  image: "/products/engwe-x26.jpg",
  motorPowerW: 250,
  maxSpeedKmh: 25,
  rangeKm: 150,
  batterySpec: "48 V / 29,2 Ah (19,2 + 10 Ah) — 1401 Wh double batterie",
  weightKg: 43.6,
  colors: [
    { name: "Noir", filter: "none" },
    { name: "Gris", filter: "saturate(0.2) brightness(1.18)" },
  ],
  specs: [
    { label: "Moteur", value: "250 W nominal (1200 W en crête) — couple 70 Nm" },
    { label: "Assistance", value: "Coupée à 25 km/h — sans permis ni immatriculation" },
    { label: "Batterie", value: "48 V / 29,2 Ah (19,2 Ah amovible + 10 Ah intégrée)" },
    { label: "Autonomie", value: "Jusqu'à 150 km en mode éco" },
    { label: "Suspensions", value: "Triple — fourche, amortisseur arrière, selle" },
    { label: "Freins", value: "Disques hydrauliques" },
    { label: "Pneus", value: '26" × 4,0" tout-terrain' },
    { label: "Poids", value: "43,6 kg — pliable, charge utile 150 kg" },
  ],
};

const VOLT_CITY_250 = {
  slug: "volt-city-250",
  name: "VOLT CITY 250",
  tagline: "E-bike urbain — 250 W nominal, batterie 48 V / 19,2 Ah (921 Wh), cadre aluminium.",
  description:
    "Le VOLT City 250 : e-bike urbain au cadre aluminium léger, moteur moyeu arrière de 250 W nominal dont l'assistance se coupe à 25 km/h — aucun permis ni immatriculation requis. Batterie lithium 48 V / 19,2 Ah (921 Wh) pour une autonomie réelle de 60 à 85 km selon le mode choisi. Le compagnon de trajet quotidien, adapté à la voie publique et aux pistes cyclables.",
  specs: [
    { label: "Moteur", value: "250 W nominal — moyeu arrière" },
    { label: "Assistance", value: "Coupée à 25 km/h — sans permis ni immatriculation" },
    { label: "Batterie", value: "48 V / 19,2 Ah (921 Wh) lithium-ion" },
    { label: "Cadre", value: "Aluminium léger" },
    { label: "Usage", value: "Ville et pistes cyclables" },
  ],
};

/* ——— 2. Nettoyage du jargon normatif (infos inutiles pour un client) ——— */

const JARGON_REPLACEMENTS: Array<[RegExp, string]> = [
  [/ — le plafond autorisé pour un EPAC/g, ""],
  [/ — plafond EPAC européen/g, ""],
  [/ — plafond européen EPAC/g, ""],
  [/ \(plafond EPAC UE\)/g, ""],
  [/,\s*plafond EPAC UE/g, ""],
  [/ au plafond EPAC européen/g, ""],
  [/ \(plafond EPAC européen\)/g, ""],
  [/ au sens du règlement \(UE\) 168\/2013/g, ""],
  [/conformément à la réglementation EPAC /g, ""],
  [/ conformément à la norme européenne EN 15194/g, " — aucun permis ni immatriculation requis"],
  [/ \(EN 15194\)/g, " — aucun permis ni immatriculation requis"],
  [/ — norme EN 15194/g, ""],
  [/ \(norme EN 15194\)/g, ""],
  [/ conforme EN 15194:2018/g, ""],
  [/ certifiée UN 38\.3/g, ""],
  [/ certifiée UN 38\.3,/g, ","],
  [/ Son moteur pédalier 250 W nominal respecte strictement le plafond européen EPAC : l'assistance se coupe automatiquement à 25 km\/h\./g, " Son moteur pédalier de 250 W nominal coupe son assistance à 25 km/h — aucun permis ni immatriculation requis."],
  [/ Conforme au règlement UE 2016\/425 sur les équipements de protection individuelle\./g, ""],
  [/homologué UE/g, "homologué"],
  [/, EPAC 250 W\./g, ", moteur 250 W."],
  [/assistance électriquement coupée/g, "assistance coupée"],
  [/ \(effectuant l'objet d'une réduction de prime d'assurance en France\)/g, " — réduction de prime d'assurance en France"],
];

const SPEC_JARGON: Array<[RegExp, string]> = [
  [/ — conforme EN 15194:2018/g, " — sans permis ni immatriculation"],
  [/EN 1078 \+ EPI UE 2016\/425/g, "EN 1078 (casques de cyclisme)"],
  [/ \(plafond EPAC UE\)/g, ""],
  [/,\s*plafond EPAC UE/g, ""],
  [/ — plafond EPAC UE/g, ""],
  [/ \(plafond européen EPAC\)/g, ""],
  [/homologué UE/g, "homologué"],
];

function cleanSpecValue(v: string): string {
  const out = cleanText(v, SPEC_JARGON);
  /* Valeur tronquée après remplacement : rétablis la mention client utile */
  if (/^Coupée à 25 km\/h\s*—?\s*$/.test(out)) return "Coupée à 25 km/h — sans permis ni immatriculation";
  return out;
}

function cleanText(s: string, extra: Array<[RegExp, string]> = []): string {
  let out = s;
  for (const [re, rep] of [...JARGON_REPLACEMENTS, ...extra]) out = out.replace(re, rep);
  return out.replace(/\s{2,}/g, " ").replace(/\s+([.,;])/g, "$1").trim();
}

/* ——— 3. Mise à jour de la base ——— */

const db = new Database(DB_PATH);

const rows = db.query("SELECT slug FROM Product").all() as { slug: string }[];
const slugs = new Set(rows.map((r) => r.slug));
console.log("Produits en base :", slugs.size);

/* ANIIOKI A8 Pro Max — données officielles UE */
if (!slugs.has("anioki-a8-pro-max")) throw new Error("anioki-a8-pro-max introuvable");
db.query(
  `UPDATE Product SET name=?, tagline=?, description=?, priceEur=?, compareAtEur=?,
     image=?, motorPowerW=?, maxSpeedKmh=?, rangeKm=?, batterySpec=?, weightKg=?,
     colors=?, specs=?, compliance='[]' WHERE slug=?`
).run(
  ANIOKI_A8_EU.name,
  ANIOKI_A8_EU.tagline,
  ANIOKI_A8_EU.description,
  ANIOKI_A8_EU.priceEur,
  ANIOKI_A8_EU.compareAtEur,
  ANIOKI_A8_EU.image,
  ANIOKI_A8_EU.motorPowerW,
  ANIOKI_A8_EU.maxSpeedKmh,
  ANIOKI_A8_EU.rangeKm,
  ANIOKI_A8_EU.batterySpec,
  ANIOKI_A8_EU.weightKg,
  JSON.stringify(ANIOKI_A8_EU.colors),
  JSON.stringify(ANIOKI_A8_EU.specs),
  "anioki-a8-pro-max"
);

/* ENGWE X26 — données officielles UE (nouveau slug, ancien supprimé) */
const oldX26 = db
  .query("SELECT category, stock, accentColor, isHero FROM Product WHERE slug IN (?, ?)")
  .get("x26-fat-1000w", "engwe-x26") as any;
db.query("DELETE FROM Product WHERE slug = ?").run("x26-fat-1000w");
db.query(
  `INSERT INTO Product (id, slug, name, category, tagline, description, priceEur, compareAtEur,
     image, accentColor, motorPowerW, maxSpeedKmh, rangeKm, batterySpec, weightKg, stock,
     compliance, specs, colors, isHero)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?)
   ON CONFLICT(slug) DO UPDATE SET
     id=excluded.id, name=excluded.name, category=excluded.category, tagline=excluded.tagline,
     description=excluded.description, priceEur=excluded.priceEur, compareAtEur=excluded.compareAtEur,
     image=excluded.image, motorPowerW=excluded.motorPowerW, maxSpeedKmh=excluded.maxSpeedKmh,
     rangeKm=excluded.rangeKm, batterySpec=excluded.batterySpec, weightKg=excluded.weightKg,
     compliance=excluded.compliance, specs=excluded.specs, colors=excluded.colors`
).run(
  "cmr-audit-engwe-x26",
  ENGWE_X26_EU.slug,
  ENGWE_X26_EU.name,
  String(oldX26?.category ?? "fat"), // « fat » — hérité de l'ancienne ligne si présente
  ENGWE_X26_EU.tagline,
  ENGWE_X26_EU.description,
  ENGWE_X26_EU.priceEur,
  ENGWE_X26_EU.compareAtEur,
  ENGWE_X26_EU.image,
  String(oldX26?.accentColor ?? "#E85D26"),
  ENGWE_X26_EU.motorPowerW,
  ENGWE_X26_EU.maxSpeedKmh,
  ENGWE_X26_EU.rangeKm,
  ENGWE_X26_EU.batterySpec,
  ENGWE_X26_EU.weightKg,
  Number(oldX26?.stock ?? 9),
  JSON.stringify(ENGWE_X26_EU.specs),
  JSON.stringify(ENGWE_X26_EU.colors),
  oldX26?.isHero ? 1 : 0
);

/* VOLT CITY 250 — remplace le modèle générique « X26 CITY 250 » */
db.query(
  `UPDATE Product SET slug=?, name=?, tagline=?, description=?, specs=?, compliance='[]'
     WHERE slug IN (?, ?)`
).run(
  VOLT_CITY_250.slug,
  VOLT_CITY_250.name,
  VOLT_CITY_250.tagline,
  VOLT_CITY_250.description,
  JSON.stringify(VOLT_CITY_250.specs),
  "x26-city-250w",
  "volt-city-250"
);

/* Tous les autres produits : nettoyage du jargon + badges supprimés */
const all = db.query("SELECT * FROM Product").all() as any[];
for (const p of all) {
  const description = cleanText(String(p.description ?? ""));
  const tagline = cleanText(String(p.tagline ?? ""));
  let specs = p.specs;
  try {
    const arr = JSON.parse(String(p.specs ?? "[]"));
    const cleaned = arr.map((s: any) => ({
      label: String(s.label),
      value: cleanSpecValue(String(s.value)),
    }));
    specs = JSON.stringify(cleaned);
  } catch {
    specs = String(p.specs ?? "[]");
  }
  db.query(
    "UPDATE Product SET description=?, tagline=?, specs=?, compliance='[]' WHERE slug=?"
  ).run(description, tagline, specs, p.slug);
}

/* ——— 4. Audit bloquant ——— */

const after = db.query("SELECT * FROM Product ORDER BY priceEur DESC").all() as any[];
const errors: string[] = [];

for (const p of after) {
  const electric = Number(p.motorPowerW) > 0;
  if (electric) {
    if (Number(p.motorPowerW) > 250) errors.push(`${p.slug}: moteur ${p.motorPowerW} W > 250 W`);
    if (Number(p.maxSpeedKmh) !== 25) errors.push(`${p.slug}: vitesse ${p.maxSpeedKmh} != 25 km/h`);
    /* Fourchettes client : pliants 980–2000 €, autres e-bikes 1750–4200 € */
    const lo = p.category === "folding" ? 980 : 1750;
    const hi = p.category === "folding" ? 2000 : 4200;
    if (Number(p.priceEur) < lo || Number(p.priceEur) > hi)
      errors.push(`${p.slug}: prix électrique ${p.priceEur} hors ${lo}–${hi} €`);
    if (Number(p.weightKg) > 0 && Number(p.weightKg) < 15)
      errors.push(`${p.slug}: poids électrique irréaliste ${p.weightKg} kg`);
  }
  if (p.category === "folding" && Number(p.priceEur) < 980)
    errors.push(`${p.slug}: pliant ${p.priceEur} < 980 €`);
  if (String(p.compliance) !== "[]") errors.push(`${p.slug}: badges de conformité non supprimés`);
  for (const banned of ["EN 15194", "UN 38.3", "Directive", "EPAC", "plafond", "éclectique", "Éclectique"]) {
    for (const field of [p.description, p.tagline, p.specs]) {
      if (String(field).includes(banned))
        errors.push(`${p.slug}: jargon restant « ${banned} »`);
    }
  }
}

console.log("\n=== AUDIT FINAL ===");
for (const p of after) {
  console.log(
    `${p.name} — ${p.priceEur} € · ${p.motorPowerW} W · ${p.maxSpeedKmh} km/h · ${p.rangeKm} km · ${p.weightKg} kg · ${p.image}`
  );
}
if (errors.length) {
  console.error("\nÉCHEC DE L'AUDIT :");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log("\nAudit OK : aucun jargon, aucun badge, tous les e-bikes ≤ 250 W / 25 km/h, prix dans les fourchettes.");

/* ——— 5. Régénération de src/lib/seed.ts ——— */

const j = (v: unknown) => JSON.stringify(v);
const lines: string[] = [];
lines.push("// Données produits électrique motors — RÉGÉNÉRÉES depuis db/custom.db");
lines.push("// après audit de réalité produits (bun scripts/update-product-reality.ts).");
lines.push("// Tous les e-bikes : moteur 250 W nominal, assistance coupée à 25 km/h.");
lines.push('// Sources constructeurs : aniioki-eu.com, engwe-bikes-eu.com (versions UE).');
lines.push('import { db } from "@/lib/db";');
lines.push("");
lines.push("export interface SeedColor {");
lines.push("  name: string;");
lines.push("  filter: string;");
lines.push("}");
lines.push("");
lines.push("export interface SeedSpec {");
lines.push("  label: string;");
lines.push("  value: string;");
lines.push("}");
lines.push("");
lines.push("interface SeedProduct {");
lines.push("  slug: string;");
lines.push("  name: string;");
lines.push("  category: string;");
lines.push("  tagline: string;");
lines.push("  description: string;");
lines.push("  priceEur: number;");
lines.push("  compareAtEur: number | null;");
lines.push("  image: string;");
lines.push("  accentColor: string;");
lines.push("  motorPowerW: number;");
lines.push("  maxSpeedKmh: number;");
lines.push("  rangeKm: number;");
lines.push("  batterySpec: string;");
lines.push("  weightKg: number;");
lines.push("  stock: number;");
lines.push("  specs: SeedSpec[];");
lines.push("  colors: SeedColor[];");
lines.push("  isHero: boolean;");
lines.push("}");
lines.push("");
lines.push("const RAW: SeedProduct[] = [");
for (const p of after) {
  lines.push("  {");
  lines.push(`    slug: ${j(p.slug)},`);
  lines.push(`    name: ${j(p.name)},`);
  lines.push(`    category: ${j(p.category)},`);
  lines.push(`    tagline: ${j(p.tagline)},`);
  lines.push(`    description: ${j(p.description)},`);
  lines.push(`    priceEur: ${Number(p.priceEur)},`);
  lines.push(`    compareAtEur: ${p.compareAtEur === null ? "null" : Number(p.compareAtEur)},`);
  lines.push(`    image: ${j(p.image)},`);
  lines.push(`    accentColor: ${j(p.accentColor)},`);
  lines.push(`    motorPowerW: ${Number(p.motorPowerW)},`);
  lines.push(`    maxSpeedKmh: ${Number(p.maxSpeedKmh)},`);
  lines.push(`    rangeKm: ${Number(p.rangeKm)},`);
  lines.push(`    batterySpec: ${j(p.batterySpec)},`);
  lines.push(`    weightKg: ${Number(p.weightKg)},`);
  lines.push(`    stock: ${Number(p.stock)},`);
  lines.push(`    specs: ${j(JSON.parse(String(p.specs)))},`);
  lines.push(`    colors: ${j(JSON.parse(String(p.colors)))},`);
  lines.push(`    isHero: ${p.isHero ? "true" : "false"},`);
  lines.push("  }");
  if (p !== after[after.length - 1]) lines.push(",");
}
lines.push("];");
lines.push("");
lines.push("export async function seedProducts() {");
lines.push("  for (const p of RAW) {");
lines.push("    await db.product.upsert({");
lines.push("      where: { slug: p.slug },");
lines.push("      update: {},");
lines.push("      create: {");
lines.push("        ...p,");
lines.push("        specs: JSON.stringify(p.specs),");
lines.push("        colors: JSON.stringify(p.colors),");
lines.push("      },");
lines.push("    });");
lines.push("  }");
lines.push("}");
lines.push("");

const { writeFileSync } = await import("fs");
writeFileSync(SEED_PATH, lines.join("\n"), "utf8");
console.log("src/lib/seed.ts régénéré (", after.length, "produits ).");

db.close();
