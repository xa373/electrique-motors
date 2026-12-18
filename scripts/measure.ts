import sharp from "sharp";
const img = sharp("scripts/shots/hero-v3.png");
const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const px = (x: number, y: number) => {
  const i = (y * W + x) * 3;
  return [data[i], data[i + 1], data[i + 2]];
};
/* bord rouge: première couleur franche (r>140, g<90, b<90) en descendant */
console.log("x | y_bord_rouge | y_bas_pneu | écart");
for (let x = 880; x <= 1180; x += 25) {
  let yRed = -1;
  for (let y = 680; y < 900; y++) {
    const [r, g, b] = px(x, y);
    if (r > 140 && g < 90 && b < 90) { yRed = y; break; }
  }
  /* bas du pneu: dernier pixel non-noir (lum>20) avant le bord rouge, en
     partant de yRed-2 vers le haut */
  let yTire = -1;
  for (let y = Math.min(yRed - 2, 899); y > 640; y--) {
    const [r, g, b] = px(x, y);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum > 22) { yTire = y; break; }
  }
  if (yRed > 0) console.log(`${x} | ${yRed} | ${yTire} | ${yTire > 0 ? yTire - yRed : "?"}`);
}
