// Suppression du fond blanc des photos produits (flood-fill depuis les bords)
// + recadrage sur le sujet + feather des contours -> PNG transparents
import sharp from "sharp";
import path from "path";

const ROOT = process.cwd();
const FILES: Array<[string, string]> = [
  ["hero1.jpg", "volt-rider-2.png"],
  ["mtb2.jpg", "fat-rider.png"],
  ["mtb3.jpg", "trail-rider.png"],
  ["fold2.webp", "fold-rider.png"],
  ["fold1.webp", "urban-fold.png"],
  ["helmet1.jpg", "casque-aero.png"],
  ["lock1.jpg", "antivol-u.png"],
];

async function removeWhiteBg(input: string, output: string) {
  const src = path.join(ROOT, "product-images", input);
  const dst = path.join(ROOT, "public", "products", output);

  const img = sharp(src).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const ch = info.channels;

  const isBg = (i: number) => data[i] > 233 && data[i + 1] > 233 && data[i + 2] > 228;

  // BFS flood-fill depuis les bords de l'image
  const visited = new Uint8Array(W * H);
  const stack: number[] = [];
  for (let x = 0; x < W; x++) {
    stack.push(x, (H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    stack.push(y * W, y * W + W - 1);
  }
  while (stack.length) {
    const p = stack.pop()!;
    if (visited[p]) continue;
    visited[p] = 1;
    if (!isBg(p * ch)) continue;
    data[p * ch + 3] = 0;
    const x = p % W;
    const y = (p / W) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < W - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - W);
    if (y < H - 1) stack.push(p + W);
  }

  // Feather : adoucir les pixels clés au contact du transparent
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      const i = p * ch;
      if (data[i + 3] === 0) continue;
      const nb =
        data[(p - 1) * ch + 3] === 0 ||
        data[(p + 1) * ch + 3] === 0 ||
        data[(p - W) * ch + 3] === 0 ||
        data[(p + W) * ch + 3] === 0;
      if (!nb) continue;
      const lum = Math.min(data[i], data[i + 1], data[i + 2]);
      if (lum > 195) {
        const a = Math.max(30, Math.min(255, (243 - lum) * 9));
        data[i + 3] = a;
      }
    }
  }

  // BBox du sujet puis recadrage
  let minX = W,
    minY = H,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * ch + 3] > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    throw new Error(`BBox vide pour ${input}`);
  }
  const pad = 6;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const width = Math.min(W, maxX + pad) - left;
  const height = Math.min(H, maxY + pad) - top;

  await sharp(Buffer.from(data), { raw: { width: W, height: H, channels: ch } })
    .extract({ left, top, width, height })
    .png({ compressionLevel: 9 })
    .toFile(dst);

  const outMeta = await sharp(dst).metadata();
  console.log(
    `${input} -> ${output} (${outMeta.width}x${outMeta.height}, aspect ${(outMeta.width! / outMeta.height!).toFixed(2)})`
  );
}

async function main() {
  for (const [input, output] of FILES) {
    await removeWhiteBg(input, output);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
