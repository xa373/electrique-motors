/**
 * Optimisation des images produit → WebP
 * ---------------------------------------
 * Convertit les PNG/JPG lourds de public/products en WebP (alpha préservé),
 * puis met à jour les chemins dans la base SQLite.
 * Idempotent : relancer ne reconvertis pas ce qui est déjà converti.
 *
 *   bun run scripts/optimize-images.ts
 */
import { Database } from "bun:sqlite";
import { readdirSync, statSync, existsSync } from "node:fs";
import { join, basename, extname } from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DIR = join(ROOT, "public", "products");
const MIN_BYTES = 150 * 1024; // ne convertit que les fichiers lourds
const MAX_W = 1200;

async function main() {
  const files = readdirSync(DIR).filter((f) =>
    /\.(png|jpe?g)$/i.test(f)
  );
  const converted: Array<[string, string]> = [];

  for (const f of files) {
    const src = join(DIR, f);
    const size = statSync(src).size;
    const out = join(DIR, basename(f, extname(f)) + ".webp");
    const slug = basename(f, extname(f));
    if (size < MIN_BYTES && !f.startsWith("rider2-cut")) continue;
    if (existsSync(out)) {
      converted.push([`/products/${basename(f, extname(f))}.png`, `/products/${slug}.webp`]);
      continue;
    }
    const img = sharp(src);
    const meta = await img.metadata();
    await img
      .resize({ width: MAX_W, withoutEnlargement: true })
      .webp({ quality: f.startsWith("rider2-cut") ? 85 : 78, effort: 4, alphaQuality: 90 })
      .toFile(out);
    const after = statSync(out).size;
    console.log(
      `${f} ${(size / 1024) | 0} Ko → ${basename(out)} ${(after / 1024) | 0} Ko (${meta.width}×${meta.height})`
    );
    converted.push([`/products/${f}`, `/products/${slug}.webp`]);
  }

  // Mise à jour de la base : chemins d'images → webp
  const db = new Database(join(ROOT, "db", "custom.db"));
  let updated = 0;
  for (const [from, to] of converted) {
    const res = db.run("UPDATE Product SET image = ? WHERE image = ?", [to, from]);
    if (res.changes > 0) {
      updated += res.changes;
      console.log(`DB: ${from} → ${to}`);
    }
  }
  db.close();
  console.log(`\nTerminé : ${converted.length} images, ${updated} lignes DB mises à jour.`);
}

main();
