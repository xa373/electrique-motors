import sharp from "sharp";
const { data, info } = await sharp("scripts/shots/hero-v3.png").raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const px = (x: number, y: number) => {
  const i = (y * W + x) * 3;
  return [data[i], data[i + 1], data[i + 2]];
};
/* bord rouge identique */
const edge: Record<number, number> = {};
for (let x = 880; x <= 1180; x += 20) {
  for (let y = 680; y < 900; y++) {
    const [r, g, b] = px(x, y);
    if (r > 140 && g < 90 && b < 90) { edge[x] = y; break; }
  }
}
/* bas du pneu: pixel GRIS clair-à-moyen (|r-g|<22, |g-b|<22, lum>26) en
   remontant depuis le bord rouge */
console.log("x | edge | tireBottom | gap");
for (const x of [900, 920, 940, 960, 980, 1000, 1020, 1040, 1060]) {
  const yRed = edge[x];
  let yTire = -1;
  if (yRed) {
    for (let y = yRed - 2; y > 640; y--) {
      const [r, g, b] = px(x, y);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 26 && Math.abs(r - g) < 22 && Math.abs(g - b) < 22) { yTire = y; break; }
    }
  }
  console.log(`${x} | ${yRed} | ${yTire} | ${yTire > 0 ? yTire - yRed : "?"}`);
}
