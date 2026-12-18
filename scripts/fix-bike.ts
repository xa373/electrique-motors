/**
 * Nettoyage de rider2-cut.png :
 * 1. Efface le bloc parasite (bande sombre semi-transparente + 2 liserés rouges
 *    verticaux) au-dessus de la roue arrière — rect x[240,314] y[226,428].
 * 2. Balayage de la zone de jonction (y 428–470) : supprime les pixels
 *    rougeâtres semi-transparents (bouts de liserés sur le pneu).
 * 3. Défrichage global : supprime le halo rouge de détourage
 *    (pixels semi-transparents à dominance rouge) partout.
 * 4. Coupe les poussières invisibles (alpha < 12).
 */
import sharp from "sharp";
import { join } from "path";

const IMG = join(process.cwd(), "public", "products", "rider2-cut.png");
const W = 1200, H = 1242;
const img = sharp(IMG).ensureAlpha();
const raw = await img.raw().toBuffer();
const idx = (x: number, y: number) => (y * W + x) * 4;

/* 1. Effacement du bloc parasite */
for (let y = 226; y <= 428; y++)
  for (let x = 240; x <= 314; x++) {
    const i = idx(x, y);
    raw[i] = 0; raw[i + 1] = 0; raw[i + 2] = 0; raw[i + 3] = 0;
  }

/* 2. Jonction : liserés résiduels sur le pneu (rougeâtres semi-transparents) */
for (let y = 426; y <= 470; y++)
  for (let x = 236; x <= 318; x++) {
    const i = idx(x, y);
    const r = raw[i], g = raw[i + 1], b = raw[i + 2], a = raw[i + 3];
    if (a > 0 && a < 252 && r > g + 16 && r > b + 8) {
      raw[i + 3] = 0;
    }
  }

/* 3. Défrichage global du halo rouge */
let killed = 0;
for (let i = 0; i < raw.length; i += 4) {
  const r = raw[i], g = raw[i + 1], b = raw[i + 2], a = raw[i + 3];
  if (a > 0 && a < 235 && r > 55 && r > g + 20 && r > b + 10) {
    raw[i + 3] = 0; killed++;
  }
  if (a > 0 && a < 12) raw[i + 3] = 0;
}
console.log(`halo rouge supprimé: ${killed} px`);

await sharp(raw, { raw: { width: W, height: H, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toFile(IMG + ".tmp");
const { execSync } = await import("child_process");
execSync(`mv "${IMG}.tmp" "${IMG}"`);
console.log("PNG réécrit");

/* Vérifications visuelles */
await sharp(IMG).extract({ left: 150, top: 150, width: 300, height: 420 }).resize(600).png().toFile("scripts/shots/lines-after.png");
/* composite sur fond rouge pour révéler tout résidu */
const redBg = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 247, g: 2, b: 17, alpha: 1 } } }).png().toBuffer();
await sharp(redBg).composite([{ input: IMG }]).png().toFile("scripts/shots/over-red.png");
await sharp(IMG).png().toFile("scripts/shots/full-after.png");
console.log("vérifications écrites");
