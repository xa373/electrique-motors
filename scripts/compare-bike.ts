import sharp from "sharp";
import { join } from "path";
const W = 1200, H = 1242;
const redBg = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 247, g: 2, b: 17, alpha: 1 } } }).png().toBuffer();
await sharp(redBg).composite([{ input: join(process.cwd(), "scripts/backup/rider2-cut.orig.png") }]).png().toFile("scripts/shots/over-red-orig.png");
/* compte les pixels par bande d'alpha dans la zone roue avant (hub + rayons) */
const cur = await sharp(join(process.cwd(), "public/products/rider2-cut.png")).ensureAlpha().raw().toBuffer();
const orig = await sharp(join(process.cwd(), "scripts/backup/rider2-cut.orig.png")).ensureAlpha().raw().toBuffer();
function stats(buf: Uint8Array, label: string) {
  let transparent = 0, semi = 0, solid = 0, total = 0;
  for (let y = 600; y < 1100; y++) for (let x = 820; x < 1200; x++) {
    const a = buf[(y * W + x) * 4 + 3]; total++;
    if (a === 0) transparent++; else if (a < 235) semi++; else solid++;
  }
  console.log(`${label}: total=${total} transparent=${transparent} semi=${semi} solide=${solid}`);
}
stats(orig, "ORIG zone roue avant");
stats(cur, "APRÈS zone roue avant");
/* diff pixel: combien de px alpha ont changé */
let changed = 0;
for (let i = 3; i < orig.length; i += 4) if (Math.abs(orig[i] - cur[i]) > 0) changed++;
console.log("px alpha modifiés au total:", changed);
