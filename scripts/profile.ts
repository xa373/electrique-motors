import sharp from "sharp";
import { join } from "path";
const W = 1200, H = 1242;
const raw = await sharp(join(process.cwd(), "public/products/rider2-cut.png")).ensureAlpha().raw().toBuffer();
const pts: [number, number][] = [];
for (let x = 890; x <= 1160; x += 2) {
  let yMax = -1;
  for (let y = H - 1; y >= 500; y--) { if (raw[(y * W + x) * 4 + 3] > 64) { yMax = y; break; } }
  if (yMax > 0) pts.push([x, yMax]);
}
console.log(JSON.stringify(pts));
