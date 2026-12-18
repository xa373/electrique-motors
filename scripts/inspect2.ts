import sharp from "sharp";
import { join } from "path";
/* zone suspecte dans le PNG nettoyé: x 300-400, y 180-460 */
await sharp(join(process.cwd(), "public/products/rider2-cut.png"))
  .extract({ left: 300, top: 180, width: 120, height: 280 }).resize(480).png()
  .toFile("scripts/shots/residue-zoom.png");
/* contact roue avant depuis la capture héro (1440x900) */
await sharp(join(process.cwd(), "scripts/shots/hero-after.png"))
  .extract({ left: 860, top: 660, width: 320, height: 240 }).resize(960).png()
  .toFile("scripts/shots/contact-zoom.png");
/* scan alpha dans x[315,380] y[220,440] du PNG */
const W = 1200;
const raw = await sharp(join(process.cwd(), "public/products/rider2-cut.png")).ensureAlpha().raw().toBuffer();
let cols: Record<number, number> = {};
for (let x = 315; x <= 380; x++) {
  let n = 0;
  for (let y = 220; y <= 440; y++) if (raw[(y * W + x) * 4 + 3] > 0) n++;
  if (n > 0) cols[x] = n;
}
console.log("colonnes non vides x[315,380] y[220,440]:", JSON.stringify(cols));
