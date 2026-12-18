/**
 * Nettoyage conservateur de rider2-cut.png :
 * 1. Efface le bloc parasite (bande sombre + 2 liserés rouges) x[240,314] y[226,428].
 * 2. Jonction y[426,470] x[236,318] : liserés résiduels rougeâtres semi-transparents.
 * 3. Défrichage TRÈS conservateur : uniquement les pixels franchement rouges
 *    (r>90, r>g+40, r>b+25) et semi-transparents — préserve rayons/moyeu gris.
 * 4. Poussières invisibles alpha<12.
 */
import sharp from "sharp";
import { join } from "path";

const IMG = join(process.cwd(), "public", "products", "rider2-cut.png");
const W = 1200, H = 1242;
const raw = await sharp(IMG).ensureAlpha().raw().toBuffer();
const idx = (x: number, y: number) => (y * W + x) * 4;

for (let y = 226; y <= 428; y++)
  for (let x = 240; x <= 314; x++) {
    const i = idx(x, y);
    raw[i] = 0; raw[i + 1] = 0; raw[i + 2] = 0; raw[i + 3] = 0;
  }

for (let y = 426; y <= 470; y++)
  for (let x = 236; x <= 318; x++) {
    const i = idx(x, y);
    const r = raw[i], g = raw[i + 1], b = raw[i + 2], a = raw[i + 3];
    if (a > 0 && a < 252 && r > g + 16 && r > b + 8) raw[i + 3] = 0;
  }

let killed = 0;
for (let i = 0; i < raw.length; i += 4) {
  const r = raw[i], g = raw[i + 1], b = raw[i + 2], a = raw[i + 3];
  if (a > 0 && a < 235 && r > 90 && r > g + 40 && r > b + 25) { raw[i + 3] = 0; killed++; }
  if (a > 0 && a < 12) raw[i + 3] = 0;
}
console.log(`franges franchement rouges supprimées: ${killed} px`);

await sharp(raw, { raw: { width: W, height: H, channels: 4 } })
  .png({ compressionLevel: 9 }).toFile(IMG + ".tmp");
const { execSync } = await import("child_process");
execSync(`mv "${IMG}.tmp" "${IMG}"`);

/* Vérifs */
await sharp(IMG).extract({ left: 150, top: 150, width: 300, height: 420 }).resize(600).png().toFile("scripts/shots/lines-after2.png");
const redBg = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 247, g: 2, b: 17, alpha: 1 } } }).png().toBuffer();
await sharp(redBg).composite([{ input: IMG }]).png().toFile("scripts/shots/over-red2.png");
console.log("vérifications écrites");
