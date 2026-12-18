import sharp from "sharp";
import { join } from "path";
const IMG = join(process.cwd(), "public", "products", "rider2-cut.png");
const W = 1200, H = 1242;
const raw = await sharp(IMG).ensureAlpha().raw().toBuffer();
const px = (x: number, y: number) => { const i = (y * W + x) * 4; return { r: raw[i], g: raw[i+1], b: raw[i+2], a: raw[i+3] }; };
/* profil bas opaque par colonne, échantillonné */
const prof: string[] = [];
for (let x = 0; x < W; x += 25) {
  let yMax = -1;
  for (let y = H - 1; y >= 0; y--) { if (raw[(y * W + x) * 4 + 3] > 64) { yMax = y; break; } }
  prof.push(`${x}:${yMax}`);
}
console.log("profil bas (x:yMax):", prof.join(" "));
/* zone traits: crop agrandi */
await sharp(IMG).extract({ left: 180, top: 150, width: 220, height: 420 }).resize(660).png().toFile("scripts/shots/lines-zoom.png");
/* roue avant: crop */
await sharp(IMG).extract({ left: 780, top: 520, width: 420, height: 722 }).png().toFile("scripts/shots/front-wheel.png");
/* roue arrière: crop */
await sharp(IMG).extract({ left: 40, top: 520, width: 480, height: 722 }).png().toFile("scripts/shots/rear-wheel.png");
console.log("crops écrits");
