// ============================================================================
// remove-bg v2 — Découpage de fond blanc AVEC gestion des zones encloses
//
// Problème v1 : le flood-fill part des bords → il n'atteint JAMAIS les zones
// encloses (triangle du cadre entre tige de selle et pédalier, creux entre
// les rayons des roues, intérieur du U de l'antivol…) qui restaient opaques.
//
// v2 : après le flood-fill extérieur, on analyse TOUTES les composantes
// connexes de "couleur fond" restantes (encloses) et on les rend
// transparentes, sauf zones protégées (textes sur pneus, decals blancs…).
// + décontamination des franges blanches sur les contours.
// ============================================================================
import sharp from "sharp";
import path from "path";

const ROOT = process.cwd();

type Rect = { x0: number; y0: number; x1: number; y1: number }; // fractions 0..1

type Job = {
  src: string;
  dst: string;
  maxW?: number;
  protect?: Rect[];
  shadow?: boolean; // balayage des ombres grises au sol (désactivé pour l'antivol)
};

// Seuils "couleur fond" : blanc pur + gris très clair (ombres douces)
const BG_MIN = 232; // canal min > 232
const BG_SPREAD = 20; // (max-min) < 20 → quasi achromatique

// Zone enclose >= 150 px de "fond" → transparente (les < 150 px sont des
// reflets/chrome et sont conservés)
const MIN_HOLE_AREA = 150;

const JOBS: Job[] = [
  // Vélo hero — textes "CHATHAM" blancs sur pneus à protéger
  {
    src: "product-images/hero1.jpg",
    dst: "public/products/volt-rider-2.png",
    maxW: 2200,
    shadow: true,
  },
  // Fat bike bleu ciel
  { src: "product-images/mtb2.jpg", dst: "public/products/fat-rider.png", maxW: 1600, shadow: true },
  // VTT vert Frey — decal "FREY" blanc + "MINION FBR" sur pneus à protéger
  { src: "product-images/mtb3.jpg", dst: "public/products/trail-rider.png", maxW: 1600, shadow: true },
  // Vélos pliants
  { src: "product-images/fold2.webp", dst: "public/products/fold-rider.png", maxW: 1400, shadow: true },
  { src: "product-images/fold1.webp", dst: "public/products/urban-fold.png", maxW: 1400, shadow: true },
  // Antivol U — gros blanc enclos dans le U (pas de balayage d'ombre : capuchon
  // acier brossé gris au bas du corps qui touche le fond)
  { src: "product-images/lock1.jpg", dst: "public/products/antivol-u.png", maxW: 1400, shadow: false },
];

// Passe-ombre : gris quasi achromatique (mn > 96, spread < 26), connecté au fond
// EXTÉRIEUR (jamais aux trous encloses des roues), dans la bande basse,
// ancré sous une masse sombre (pneu) dans la même colonne.
const SHADOW_MN = 96;
const SHADOW_SPREAD = 26;
const ANCHOR_DEPTH = 240;

type Comp = { area: number; minX: number; minY: number; maxX: number; maxY: number };

function isBg(r: number, g: number, b: number): boolean {
  const mn = Math.min(r, g, b);
  const mx = Math.max(r, g, b);
  return mn > BG_MIN && mx - mn < BG_SPREAD;
}

async function cutout(job: Job, survey: boolean) {
  const src = path.join(ROOT, job.src);
  const dst = path.join(ROOT, job.dst);

  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const ch = info.channels;
  const N = W * H;

  // --- Étape 1 : flood-fill depuis les bords sur les pixels "fond" ---
  const state = new Uint8Array(N); // 0 = non visité, 1 = fond extérieur (transparent), 2 = traité enclos
  const stack: number[] = [];
  for (let x = 0; x < W; x++) {
    stack.push(x, (H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    stack.push(y * W, y * W + W - 1);
  }
  while (stack.length) {
    const p = stack.pop()!;
    if (state[p]) continue;
    const i = p * ch;
    if (!isBg(data[i], data[i + 1], data[i + 2])) continue;
    state[p] = 1;
    data[i + 3] = 0;
    const x = p % W;
    const y = (p / W) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < W - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - W);
    if (y < H - 1) stack.push(p + W);
  }

  // --- Étape 2 : composantes encloses de "fond" restantes ---
  const comps: Comp[] = [];
  const compId = new Int32Array(N).fill(-1);
  for (let p = 0; p < N; p++) {
    if (state[p]) continue;
    const i = p * ch;
    if (!isBg(data[i], data[i + 1], data[i + 2])) continue;
    // nouvelle composante — BFS
    const comp: Comp = { area: 0, minX: W, minY: H, maxX: 0, maxY: 0 };
    const pixels: number[] = [];
    stack.push(p);
    state[p] = 2;
    while (stack.length) {
      const q = stack.pop()!;
      pixels.push(q);
      comp.area++;
      const qx = q % W;
      const qy = (q / W) | 0;
      if (qx < comp.minX) comp.minX = qx;
      if (qx > comp.maxX) comp.maxX = qx;
      if (qy < comp.minY) comp.minY = qy;
      if (qy > comp.maxY) comp.maxY = qy;
      if (qx > 0 && !state[q - 1] && isBg(data[(q - 1) * ch], data[(q - 1) * ch + 1], data[(q - 1) * ch + 2])) { state[q - 1] = 2; stack.push(q - 1); }
      if (qx < W - 1 && !state[q + 1] && isBg(data[(q + 1) * ch], data[(q + 1) * ch + 1], data[(q + 1) * ch + 2])) { state[q + 1] = 2; stack.push(q + 1); }
      if (qy > 0 && !state[q - W] && isBg(data[(q - W) * ch], data[(q - W) * ch + 1], data[(q - W) * ch + 2])) { state[q - W] = 2; stack.push(q - W); }
      if (qy < H - 1 && !state[q + W] && isBg(data[(q + W) * ch], data[(q + W) * ch + 1], data[(q + W) * ch + 2])) { state[q + W] = 2; stack.push(q + W); }
    }
    const id = comps.length;
    for (const q of pixels) compId[q] = id;
    comps.push(comp);
  }

  // --- Étape 3 : décision par composante (protection / trou) ---
  let removedHoles = 0;
  let keptProtected = 0;
  const surveyLines: string[] = [];
  for (let id = 0; id < comps.length; id++) {
    const c = comps[id];
    const cx = ((c.minX + c.maxX) / 2) / W;
    const cy = ((c.minY + c.maxY) / 2) / H;
    const inProtect = (job.protect ?? []).some(
      (r) => cx >= r.x0 && cx <= r.x1 && cy >= r.y0 && cy <= r.y1
    );
    const keep = inProtect || c.area < MIN_HOLE_AREA;
    if (keep) {
      keptProtected++;
      if (survey && c.area >= 60) {
        surveyLines.push(
          `KEEP  id=${id} area=${c.area} bbox=[${c.minX},${c.minY} → ${c.maxX},${c.maxY}] center=(${cx.toFixed(3)},${cy.toFixed(3)})`
        );
      }
      continue;
    }
    removedHoles++;
    if (survey && c.area >= 400) {
      surveyLines.push(
        `HOLE  id=${id} area=${c.area} bbox=[${c.minX},${c.minY} → ${c.maxX},${c.maxY}] center=(${cx.toFixed(3)},${cy.toFixed(3)})`
      );
    }
    // rendre transparent
  }

  for (let p = 0; p < N; p++) {
    if (compId[p] < 0) continue;
    const c = comps[compId[p]];
    const cx = ((c.minX + c.maxX) / 2) / W;
    const cy = ((c.minY + c.maxY) / 2) / H;
    const inProtect = (job.protect ?? []).some(
      (r) => cx >= r.x0 && cx <= r.x1 && cy >= r.y0 && cy <= r.y1
    );
    if (!inProtect && c.area >= MIN_HOLE_AREA) {
      data[p * ch + 3] = 0;
    }
  }

  // --- Étape 3b : balayage des ombres grises au sol (bande basse) ---
  if (job.shadow) {
    // maxY des pixels sombres (pneus) = vrai bas du vélo (les ombres sont
    // grises et traînent en dessous)
    let yDarkMax = 0;
    for (let y = H - 1; y >= 0; y--) {
      let found = false;
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * ch;
        if (data[i + 3] > 12) {
          const mn = Math.min(data[i], data[i + 1], data[i + 2]);
          const sp = Math.max(data[i], data[i + 1], data[i + 2]) - mn;
          if (mn < 110 && sp < 60) {
            found = true;
            break;
          }
        }
      }
      if (found) {
        yDarkMax = y;
        break;
      }
    }
    const bandTop = Math.max(0, yDarkMax - Math.round(H * 0.025));

    const isShadowPx = (p: number) => {
      const i = p * ch;
      if (data[i + 3] === 0) return false;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const mn = Math.min(r, g, b);
      const sp = Math.max(r, g, b) - mn;
      return mn > SHADOW_MN && sp < SHADOW_SPREAD;
    };
    // ancre : en remontant la colonne (en sautant le transparent), une masse
    // sombre (pneu) doit apparaître — sinon ce n'est pas une ombre au sol
    const hasDarkAbove = (p: number) => {
      const x = p % W;
      let y = (p / W) | 0;
      let steps = 0;
      while (y >= 0 && steps < ANCHOR_DEPTH) {
        const q = y * W + x;
        const i = q * ch;
        if (data[i + 3] > 12) {
          const mn = Math.min(data[i], data[i + 1], data[i + 2]);
          if (mn < 110) return true;
        }
        y--;
        steps++;
      }
      return false;
    };

    // BFS depuis le fond EXTÉRIEUR uniquement (state===1) — les trous encloses
    // des roues (state===2) ne peuvent pas propager le balayage
    const sweep: number[] = [];
    for (let p = 0; p < N; p++) {
      if (state[p] !== 1) continue;
      const y = (p / W) | 0;
      if (y < bandTop) continue;
      const nb = [p - 1, p + 1, p - W, p + W];
      const x = p % W;
      for (const q of nb) {
        if (q < 0 || q >= N) continue;
        if (q === p - 1 && x === 0) continue;
        if (q === p + 1 && x === W - 1) continue;
        if (state[q]) continue; // déjà transparent ou déjà traité
        if (((q / W) | 0) < bandTop) continue;
        if (isShadowPx(q) && hasDarkAbove(q)) {
          data[q * ch + 3] = 0;
          state[q] = 3;
          sweep.push(q);
        }
      }
    }
    while (sweep.length) {
      const p = sweep.pop()!;
      const x = p % W;
      const y = (p / W) | 0;
      const nbs: number[] = [];
      if (x > 0) nbs.push(p - 1);
      if (x < W - 1) nbs.push(p + 1);
      if (y > 0) nbs.push(p - W);
      if (y < H - 1) nbs.push(p + W);
      for (const q of nbs) {
        if (state[q]) continue;
        if (((q / W) | 0) < bandTop) continue;
        if (isShadowPx(q) && hasDarkAbove(q)) {
          data[q * ch + 3] = 0;
          state[q] = 3;
          sweep.push(q);
        }
      }
    }
    console.log(`  passe-ombre: bande y≥${bandTop} (yDarkMax=${yDarkMax})`);
  }

  // --- Étape 3c : polissage ---
  // (a) franges claires collées au sujet SOUS la masse sombre (résidus d'ombre)
  // — uniquement pour les images avec ombres au sol (l'antivol a un capuchon
  // acier brossé clair qu'il ne faut pas toucher)
  if (job.shadow) {
    let yDarkMax = 0;
    for (let y = H - 1; y >= 0; y--) {
      let found = false;
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * ch;
        if (data[i + 3] > 12) {
          const mn = Math.min(data[i], data[i + 1], data[i + 2]);
          const sp = Math.max(data[i], data[i + 1], data[i + 2]) - mn;
          if (mn < 110 && sp < 60) {
            found = true;
            break;
          }
        }
      }
      if (found) {
        yDarkMax = y;
        break;
      }
    }
    const fringeTop = Math.max(0, yDarkMax - 3);
    const nearTransparent = (x: number, y: number) => {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          if (data[(ny * W + nx) * ch + 3] === 0) return true;
        }
      }
      return false;
    };
    let fringe = 0;
    for (let y = fringeTop; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * ch;
        if (data[i + 3] === 0) continue;
        const mn = Math.min(data[i], data[i + 1], data[i + 2]);
        const sp = Math.max(data[i], data[i + 1], data[i + 2]) - mn;
        if (mn > 190 && sp < 28 && nearTransparent(x, y)) {
          data[i + 3] = 0;
          fringe++;
        }
      }
    }
    console.log(`  franges claires bande basse supprimées: ${fringe}px`);

    // (b) composantes détachées claires (reflets flottants au sol) — on garde
    // la composante principale + toute composante ≥ 12 % de sa taille
    const label = new Int32Array(N).fill(-1);
    const areas: number[] = [];
    const lightFlags: boolean[] = [];
    const stack2: number[] = [];
    for (let p = 0; p < N; p++) {
      if (data[p * ch + 3] <= 12 || label[p] >= 0) continue;
      const id = areas.length;
      let area = 0;
      let lightCount = 0;
      stack2.push(p);
      label[p] = id;
      while (stack2.length) {
        const q = stack2.pop()!;
        area++;
        const i = q * ch;
        const mn = Math.min(data[i], data[i + 1], data[i + 2]);
        const sp = Math.max(data[i], data[i + 1], data[i + 2]) - mn;
        if (mn > 96 && sp < 30) lightCount++;
        const qx = q % W;
        const qy = (q / W) | 0;
        if (qx > 0 && label[q - 1] < 0 && data[(q - 1) * ch + 3] > 12) { label[q - 1] = id; stack2.push(q - 1); }
        if (qx < W - 1 && label[q + 1] < 0 && data[(q + 1) * ch + 3] > 12) { label[q + 1] = id; stack2.push(q + 1); }
        if (qy > 0 && label[q - W] < 0 && data[(q - W) * ch + 3] > 12) { label[q - W] = id; stack2.push(q - W); }
        if (qy < H - 1 && label[q + W] < 0 && data[(q + W) * ch + 3] > 12) { label[q + W] = id; stack2.push(q + W); }
      }
      areas.push(area);
      lightFlags.push(lightCount / area > 0.75);
    }
    if (areas.length > 1) {
      const mainArea = Math.max(...areas);
      let removedDetached = 0;
      for (let id = 0; id < areas.length; id++) {
        if (areas[id] >= mainArea * 0.12 || !lightFlags[id]) continue;
        // supprimer cette composante détachée claire
        for (let p = 0; p < N; p++) {
          if (label[p] === id) data[p * ch + 3] = 0;
        }
        removedDetached++;
        console.log(`  reflet détaché supprimé: area=${areas[id]}`);
      }
    }
  }

  // --- Étape 4 : décontamination des franges blanches (contours) ---
  // Pixels opaques collés au transparent : fondre l'alpha selon la blancheur
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      const i = p * ch;
      if (data[i + 3] === 0) continue;
      const nbT =
        (x > 0 && data[(p - 1) * ch + 3] === 0) ||
        (x < W - 1 && data[(p + 1) * ch + 3] === 0) ||
        (y > 0 && data[(p - W) * ch + 3] === 0) ||
        (y < H - 1 && data[(p + W) * ch + 3] === 0);
      if (!nbT) continue;
      const mn = Math.min(data[i], data[i + 1], data[i + 2]);
      if (mn > 218) {
        const a = Math.max(0, Math.min(230, Math.round((248 - mn) * 4.5)));
        data[i + 3] = a;
      }
    }
  }

  // --- Étape 5 : recadrage sur le sujet + resize + export ---
  let minX = W, minY = H, maxX = 0, maxY = 0;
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
  if (maxX <= minX || maxY <= minY) throw new Error(`BBox vide pour ${job.src}`);
  const pad = 10;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const width = Math.min(W - 1, maxX + pad) - left;
  const height = Math.min(H - 1, maxY + pad) - top;

  let out = sharp(Buffer.from(data), { raw: { width: W, height: H, channels: ch } }).extract({
    left,
    top,
    width,
    height,
  });
  if (job.maxW && width > job.maxW) {
    out = out.resize({ width: job.maxW, kernel: "lanczos3" });
  }
  await out.png({ compressionLevel: 9 }).toFile(dst);

  const meta = await sharp(dst).metadata();
  console.log(
    `\n${path.basename(job.src)} -> ${path.basename(job.dst)} (${meta.width}x${meta.height}, aspect ${(meta.width! / meta.height!).toFixed(3)})`
  );
  console.log(`  trous encloses supprimés: ${removedHoles}, composantes conservées: ${keptProtected}`);
  console.log(`  ombres balayées: ${job.shadow ? "oui" : "non"}`);
  if (survey && surveyLines.length) {
    console.log("  --- survey (composantes ≥ 60 px) ---");
    for (const l of surveyLines.slice(0, 80)) console.log("  " + l);
  }
}

async function main() {
  const survey = process.argv.includes("--survey");
  for (const job of JOBS) {
    await cutout(job, survey);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
