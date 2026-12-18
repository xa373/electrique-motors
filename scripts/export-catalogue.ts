// Export catalogue ÉlectriqueMotors — images + descriptions + prix -> ZIP
import { Database } from "bun:sqlite";
import { mkdirSync, copyFileSync, writeFileSync, readdirSync, rmSync, existsSync, statSync } from "node:fs";
import { basename, join, extname } from "node:path";

const ROOT = "/home/z/my-project";
const PUB = join(ROOT, "public");
const STAGE = join(ROOT, "download", "electriquemotors-catalogue");
const IMG_DIR = join(STAGE, "images");
const DESC_DIR = join(STAGE, "descriptions");

const CATEGORIES: Record<string, string> = {
  fat: "Fat bike électrique",
  folding: "Vélo électrique pliant",
  city: "Vélo électrique de ville",
  cargo: "Vélo cargo électrique",
  scooter: "Trottinette électrique",
  accessory: "Accessoire",
};

function thousand(n: string): string {
  return n.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
function eurMd(n: number): string {
  const [i, d] = n.toFixed(2).split(".");
  const dec = d === "00" ? "" : (d.endsWith("0") ? "," + d[0] : "," + d);
  return `${thousand(i)}${dec} €`;
}
function eurCsv(n: number): string {
  return n.toFixed(2).replace(".", ",");
}
function csvCell(v: string | number | null): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

interface Spec { label: string; value: string }
interface Color { name: string; filter: string }
interface Compliance { code: string; label: string; detail: string }
function parseJson<T>(s: string): T[] {
  try { const v = JSON.parse(s); return Array.isArray(v) ? v as T[] : []; } catch { return []; }
}

interface Row {
  slug: string; name: string; category: string; tagline: string; description: string;
  priceEur: number; compareAtEur: number | null; image: string;
  motorPowerW: number; maxSpeedKmh: number; rangeKm: number; batterySpec: string;
  weightKg: number; stock: number; isHero: number;
  compliance: string; specs: string; colors: string;
}

const db = new Database(join(ROOT, "db", "custom.db"), { readonly: true });
const rows = db.query(
  `SELECT slug, name, category, tagline, description, priceEur, compareAtEur, image,
          motorPowerW, maxSpeedKmh, rangeKm, batterySpec, weightKg, stock, isHero,
          compliance, specs, colors
   FROM Product ORDER BY priceEur DESC`
).all() as unknown as Row[];
db.close();
console.log(`Produits en base : ${rows.length}`);

// Staging
rmSync(STAGE, { recursive: true, force: true });
mkdirSync(IMG_DIR, { recursive: true });
mkdirSync(DESC_DIR, { recursive: true });

const pubFiles = readdirSync(join(PUB, "products"));
const manifest: { slug: string; files: string[] }[] = [];

for (const r of rows) {
  // --- Images ---
  const mainBase = basename(r.image); // ex: rider2-cut.png
  const mainExt = extname(mainBase); // .png
  const mainSrc = join(PUB, "products", mainBase);
  if (!existsSync(mainSrc)) { console.error(`  !! image manquante pour ${r.slug}: ${mainBase}`); continue; }
  const files: string[] = [];
  copyFileSync(mainSrc, join(IMG_DIR, `${r.slug}${mainExt}`));
  files.push(`images/${r.slug}${mainExt}`);

  // Variantes du même produit dans public/products (même base de nom de slug ou d'image)
  const bases = [r.slug, mainBase.replace(mainExt, "")];
  let altN = 0;
  for (const f of pubFiles) {
    if (f === mainBase) continue;
    const stem = f.replace(extname(f), "");
    if (!bases.some((b) => stem === b || stem.startsWith(`${b}-`))) continue;
    const ext = extname(f);
    if (ext === mainExt && stem === r.slug) continue; // déjà copié comme principale
    copyFileSync(join(PUB, "products", f), join(IMG_DIR, `${r.slug}-alt-${++altN}${ext}`));
    files.push(`images/${r.slug}-alt-${altN}${ext}`);
  }
  manifest.push({ slug: r.slug, files });

  // --- Description .md ---
  const specs = parseJson<Spec>(r.specs);
  const colors = parseJson<Color>(r.colors);
  const compliance = parseJson<Compliance>(r.compliance);
  const cat = CATEGORIES[r.category] ?? r.category;
  const lines: string[] = [];
  lines.push(`# ${r.name}`);
  lines.push("");
  lines.push(`**Référence site :** \`${r.slug}\`  `);
  lines.push(`**Catégorie :** ${cat}  `);
  lines.push(`**Prix de vente :** ${eurMd(r.priceEur)} TTC (TVA 20 % incluse)`);
  if (r.compareAtEur) lines.push(`**Prix barré / avant remise :** ${eurMd(r.compareAtEur)} TTC`);
  lines.push(`**Stock disponible :** ${r.stock} unité${r.stock > 1 ? "s" : ""}  `);
  lines.push("");
  lines.push(`> ${r.tagline}`);
  lines.push("");
  lines.push("## Description");
  lines.push("");
  lines.push(r.description);
  lines.push("");
  lines.push("## Fiche technique");
  lines.push("");
  if (r.motorPowerW > 0) lines.push(`- **Puissance moteur :** ${r.motorPowerW} W`);
  if (r.maxSpeedKmh > 0) lines.push(`- **Vitesse maximale :** ${r.maxSpeedKmh} km/h`);
  if (r.rangeKm > 0) lines.push(`- **Autonomie :** ${r.rangeKm} km`);
  if (r.batterySpec && r.batterySpec !== "—") lines.push(`- **Batterie :** ${r.batterySpec}`);
  if (r.weightKg > 0) lines.push(`- **Poids :** ${r.weightKg} kg`);
  lines.push("");
  if (specs.length) {
    lines.push("## Caractéristiques détaillées");
    lines.push("");
    lines.push("| Élément | Détail |");
    lines.push("|---|---|");
    for (const s of specs) lines.push(`| ${s.label} | ${s.value} |`);
    lines.push("");
  }
  if (colors.length) {
    lines.push("## Coloris disponibles");
    lines.push("");
    for (const c of colors) lines.push(`- ${c.name}`);
    lines.push("");
  }
  if (compliance.length) {
    lines.push("## Conformité européenne");
    lines.push("");
    for (const c of compliance) lines.push(`- **${c.code} — ${c.label}** : ${c.detail}`);
    lines.push("");
  }
  lines.push("## Images produit");
  lines.push("");
  for (const f of files) lines.push(`- ${f}`);
  lines.push("");
  writeFileSync(join(DESC_DIR, `${r.slug}.md`), lines.join("\n"), "utf8");
}

// --- Catalogue CSV (séparateur ; + BOM UTF-8 pour Excel FR) ---
const header = [
  "Référence (slug)", "Nom du produit", "Catégorie", "Prix TTC (EUR)", "Prix barré TTC (EUR)",
  "Accroche commerciale", "Moteur (W)", "Vitesse max (km/h)", "Autonomie (km)", "Batterie",
  "Poids (kg)", "Stock", "Image principale", "Fichier description", "Images",
];
const csvLines = [header.join(";")];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  const m = manifest.find((x) => x.slug === r.slug);
  csvLines.push([
    r.slug, r.name, CATEGORIES[r.category] ?? r.category, eurCsv(r.priceEur),
    r.compareAtEur ? eurCsv(r.compareAtEur) : "",
    r.tagline, r.motorPowerW, r.maxSpeedKmh, r.rangeKm, r.batterySpec,
    r.weightKg > 0 ? eurCsv(r.weightKg) : "", r.stock,
    m?.files[0] ?? "", `descriptions/${r.slug}.md`, (m?.files ?? []).join(" | "),
  ].map(csvCell).join(";"));
}
writeFileSync(join(STAGE, "catalogue-produits.csv"), "\uFEFF" + csvLines.join("\r\n"), "utf8");

// --- README ---
const date = new Date().toLocaleDateString("fr-FR");
const readme: string[] = [];
readme.push("# ÉlectriqueMotors — Catalogue produits (export complet)");
readme.push("");
readme.push(`Export généré le **${date}** depuis la base produits du site.`);
readme.push(`${rows.length} produits (vélos électriques, trottinette et accessoires).`);
readme.push("");
readme.push("## Contenu de l'archive");
readme.push("");
readme.push("- `catalogue-produits.csv` — tableau complet : noms, prix TTC, prix barrés, fiches techniques, stock et liste des images (ouvrable dans Excel / LibreOffice).");
readme.push("- `descriptions/` — une fiche produit `.md` par produit : description complète, caractéristiques, coloris, conformité européenne et prix.");
readme.push("- `images/` — toutes les images produit du site (image principale + variantes, nommées par référence produit).");
readme.push("");
readme.push("## Prix");
readme.push("");
readme.push("Tous les prix sont **TTC, TVA française 20 % incluse**. Le « prix barré » correspond au prix avant remise lorsque celui-ci existe.");
readme.push("");
readme.push("## Liste des produits et prix");
readme.push("");
readme.push("| Produit | Prix TTC | Prix barré |");
readme.push("|---|---|---|");
for (const r of rows) {
  readme.push(`| ${r.name} | ${eurMd(r.priceEur)} | ${r.compareAtEur ? eurMd(r.compareAtEur) : "—"} |`);
}
readme.push("");
readme.push("## Conformité");
readme.push("");
readme.push("Les vélos à assistance électrique 250 W sont conformes au cadre européen EPAC (EN 15194) : assistance plafonnée à 25 km/h. Les modèles > 250 W sont vendus pour un usage privé / terrain fermé (non homologués voie publique UE). Les mentions de conformité détaillées figurent sur chaque fiche produit.");
readme.push("");
writeFileSync(join(STAGE, "README.md"), readme.join("\n"), "utf8");

// --- ZIP ---
const zipPath = join(ROOT, "download", "electriquemotors-catalogue.zip");
rmSync(zipPath, { force: true });
const proc = Bun.spawnSync(["zip", "-r", "-q", "electriquemotors-catalogue.zip", "electriquemotors-catalogue"], {
  cwd: join(ROOT, "download"),
});
if (proc.exitCode !== 0) {
  console.error(new TextDecoder().decode(proc.stderr));
  process.exit(1);
}
const size = statSync(zipPath).size;
console.log(`ZIP créé : ${zipPath} (${(size / 1024 / 1024).toFixed(2)} Mo)`);
console.log(`Images exportées : ${readdirSync(IMG_DIR).length}`);
console.log(`Fiches descriptions : ${readdirSync(DESC_DIR).length}`);

// Nettoyage du dossier d'étape (on ne garde que le ZIP)
rmSync(STAGE, { recursive: true, force: true });
console.log("Dossier d'étape nettoyé — archive prête dans download/");
