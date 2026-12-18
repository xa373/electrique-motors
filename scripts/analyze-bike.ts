/**
 * Analyse géométrique de rider2-cut.png
 * 1. Dimensions réelles
 * 2. Points de contact des roues (colonnes les plus basses opaques)
 * 3. Localisation exacte des 2 traits verticaux parasites (pixels rosés)
 */
import sharp from "sharp";
import { join } from "path";

const IMG = join(process.cwd(), "public", "products", "rider2-cut.png");

const meta = await sharp(IMG).metadata();
const W = meta.width!, H = meta.height!;
console.log(`dimensions: ${W}x${H}`);

const raw = await sharp(IMG).ensureAlpha().raw().toBuffer();
const A = (x: number, y: number) => raw[(y * W + x) * 4 + 3];

/* --- 1. Bas opaque par colonne (profil du sol) --- */
const bottom = new Int16Array(W);
for (let x = 0; x < W; x++) {
  let yMax = -1;
  for (let y = H - 1; y >= 0; y--) {
    if (A(x, y) > 64) { yMax = y; break; }
  }
  bottom[x] = yMax;
}

/* Lissage léger + détection des 2 minima locaux = contacts roues */
// contacts: cherche les deux zones où bottom est maximal (roues posées)
// et le creux central (pédales/moteur remontés)
const contacts: { x: number; y: number }[] = [];
let inPeak = false;
let peakStart = 0;
for (let x = 1; x < W; x++) {
  const b = bottom[x] < 0 ? -1 : bottom[x];
  const prev = bottom[x - 1];
  // seuil: considère "posé" si bottom >= H - 30
  const planted = b >= H - 34;
  if (planted && !inPeak) { inPeak = true; peakStart = x; }
  if (!planted && inPeak) {
    inPeak = false;
    // centre du pic
    let sum = 0, n = 0, yBest = -1;
    for (let xx = peakStart; xx < x; xx++) { sum += xx; n++; if (bottom[xx] > yBest) yBest = bottom[xx]; }
    contacts.push({ x: Math.round(sum / n), y: yBest });
  }
}
if (inPeak) {
  let sum = 0, n = 0, yBest = -1;
  for (let xx = peakStart; xx < W; xx++) { sum += xx; n++; if (bottom[xx] > yBest) yBest = bottom[xx]; }
  contacts.push({ x: Math.round(sum / n), y: yBest });
}
console.log("contacts roues (x, yBas):", JSON.stringify(contacts));

/* --- 2. Traits verticaux rosés au-dessus de la roue arrière --- */
/* Zone de recherche: quart supérieur gauche, hors du vélo (alpha faible autour) */
const rows: Map<number, { n: number; yMin: number; yMax: number; rAvg: number }> = new Map();
for (let x = 0; x < Math.floor(W * 0.45); x++) {
  let n = 0, yMin = H, yMax = -1, rSum = 0;
  for (let y = 0; y < Math.floor(H * 0.62); y++) {
    const i = (y * W + x) * 4;
    const r = raw[i], g = raw[i + 1], b = raw[i + 2], a = raw[i + 3];
    if (a > 40 && r > 70 && r > g + 22 && r > b + 12 && g < 120) {
      n++; if (y < yMin) yMin = y; if (y > yMax) yMax = y; rSum += r;
    }
  }
  if (n >= 25) rows.set(x, { n, yMin, yMax, rAvg: rSum / n });
}
/* regroupe les colonnes contiguës */
const groups: { x0: number; x1: number; yMin: number; yMax: number; n: number }[] = [];
let cur: { x0: number; x1: number; yMin: number; yMax: number; n: number } | null = null;
const xs = [...rows.keys()].sort((a, b) => a - b);
for (const x of xs) {
  const r = rows.get(x)!;
  if (cur && x - cur.x1 <= 3) {
    cur.x1 = x; cur.yMin = Math.min(cur.yMin, r.yMin); cur.yMax = Math.max(cur.yMax, r.yMax); cur.n += r.n;
  } else {
    if (cur) groups.push(cur);
    cur = { x0: x, x1: x, yMin: r.yMin, yMax: r.yMax, n: r.n };
  }
}
if (cur) groups.push(cur);
console.log("groupes de colonnes rosées (traits verticaux):", JSON.stringify(groups));

/* --- 3. Échantillon du liseré de détourage: opacité près du bord --- */
/* mesure l'épaisseur du halo: nombre de px semi-transparents (a entre 30 et 220)
   sur une colonne traversant le pneu arrière */
const probeX = Math.floor(contacts[0]?.x ?? 150);
let halo = 0;
for (let y = 0; y < H; y++) {
  const a = A(probeX, y);
  if (a > 25 && a < 225) halo++;
}
console.log(`colonne x=${probeX}: pixels semi-transparents (halo) = ${halo}`);
