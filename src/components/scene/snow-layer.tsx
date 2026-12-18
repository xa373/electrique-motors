"use client";

import { useEffect, useRef } from "react";
import { useUI } from "@/store/ui-store";

/* ================================================================== */
/* NEIGE RÉALISTE — canvas plein écran (z-5), décoration hivernale     */
/* indépendante (toggle « décor hiver » dans la navigation, persisté). */
/*                                                                     */
/* Deux familles de flocons pré-rendus en sprites :                    */
/*   • CRISTAUX — dendrites hexagonales dessinées vectoriellement      */
/*     (6 branches, ramifications, cœur lumineux) pour les flocons    */
/*     proches ; rotation lente individuelle, netteté variable.        */
/*   • BOKEH — disques dégradés doux pour les flocons éloignés,        */
/*     avec 3 niveaux de flou (profondeur de champ).                   */
/*                                                                     */
/* Profondeur : taille, vitesse, opacité, balancement et famille de    */
/* sprite liés à z (0.25 loin → 1 proche). Vent global lent (deux      */
/* sinusoïdes superposées).                                            */
/*                                                                     */
/* COUPLAGE AU DÉFILEMENT : scroller fait remonter les flocons selon   */
/* leur profondeur → la neige participe à la perspective du scroll.    */
/*                                                                     */
/* Perf : devicePixelRatio plafonné à 2, densité adaptée à l'écran,    */
/* drawImage uniquement, pause auto via rAF quand l'onglet est masqué. */
/* prefers-reduced-motion : un seul frame statique.                    */
/* ================================================================== */

type Flake = {
  x: number;
  y: number;
  z: number; // profondeur 0.25 (loin) → 1 (proche)
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  size: number;
  alpha: number;
  sprite: number;
  rot: number;
  rotSpeed: number;
};

/* ---- Sprite bokeh : disque doux (flocons éloignés) ---- */
function makeBokehSprite(sharpness: number): HTMLCanvasElement {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25 * sharpness + 0.15, "rgba(244,248,255,0.85)");
  g.addColorStop(0.55 * sharpness + 0.3, "rgba(228,238,255,0.28)");
  g.addColorStop(1, "rgba(228,238,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return c;
}

/* ---- Sprite cristal : dendrite hexagonale réaliste (flocons proches) ---- */
function makeCrystalSprite(seedRand: () => number): HTMLCanvasElement {
  const s = 128;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d")!;
  const cx = s / 2;
  const cy = s / 2;
  const R = s * 0.46;

  /* Halo doux autour du cristal — lumière ambiante */
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, s / 2);
  halo.addColorStop(0, "rgba(235,244,255,0.30)");
  halo.addColorStop(0.55, "rgba(235,244,255,0.10)");
  halo.addColorStop(1, "rgba(235,244,255,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, s, s);

  /* 6 branches principales + ramifications aléatoires mais symétriques */
  const branches: Array<{ len: number; at: number; spread: number }> = [];
  const n = 2 + Math.floor(seedRand() * 2); // 2 à 3 paires de ramifications
  for (let i = 0; i < n; i++) {
    branches.push({
      len: 0.18 + seedRand() * 0.16,
      at: 0.4 + (i / n) * 0.42 + seedRand() * 0.06,
      spread: 0.9 + seedRand() * 0.35, // radians depuis l'axe
    });
  }

  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(220,236,255,0.9)";
  ctx.shadowBlur = 6;

  for (let arm = 0; arm < 6; arm++) {
    const a = (arm * Math.PI) / 3;
    const ux = Math.cos(a);
    const uy = Math.sin(a);

    /* Branche principale, légèrement effilée */
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx + ux * R * 0.08, cy + uy * R * 0.08);
    ctx.lineTo(cx + ux * R, cy + uy * R);
    ctx.stroke();

    /* Ramifications symétriques de part et d'autre */
    for (const b of branches) {
      const bx = cx + ux * R * b.at;
      const by = cy + uy * R * b.at;
      ctx.lineWidth = 2.1;
      for (const sign of [-1, 1]) {
        const ba = a + sign * b.spread;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ba) * R * b.len, by + Math.sin(ba) * R * b.len);
        ctx.stroke();
      }
    }

    /* Cristallite terminale */
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(cx + ux * R, cy + uy * R, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  /* Cœur hexagonal lumineux */
  ctx.shadowBlur = 10;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const px = cx + Math.cos(a) * R * 0.16;
    const py = cy + Math.sin(a) * R * 0.16;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  return c;
}

export function SnowLayer() {
  const snow = useUI((s) => s.snow);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!snow) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    /* Sprites : 3 bokeh (flou croissant) + 4 cristaux uniques */
    const sprites = [
      makeBokehSprite(1),
      makeBokehSprite(0.6),
      makeBokehSprite(0.3),
      makeCrystalSprite(Math.random),
      makeCrystalSprite(Math.random),
      makeCrystalSprite(Math.random),
      makeCrystalSprite(Math.random),
    ];
    const CRYSTAL = 3; // index de départ des cristaux

    let flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let lastScrollY = window.scrollY;

    const seed = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const count = Math.max(40, Math.min(150, Math.round((w * h) / 16500)));
      flakes = Array.from({ length: count }, () => {
        const z = 0.25 + Math.random() * 0.75;
        const crystal = z > 0.74;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          vy: 12 + z * 46,
          swayAmp: 8 + z * 20,
          swayFreq: 0.22 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          size: crystal
            ? (7 + z * 15) * (0.85 + Math.random() * 0.4)
            : (1.6 + z * 5) * 2,
          alpha: crystal ? 0.75 + Math.random() * 0.25 : 0.3 + z * 0.5,
          sprite: crystal
            ? CRYSTAL + Math.floor(Math.random() * 4)
            : z > 0.42
              ? 1
              : 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.7, // rad/s
        };
      });
    };

    const draw = (dt: number, t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const wind = (Math.sin(t * 0.00022) * 0.62 + Math.sin(t * 0.00009) * 0.38) * 24;
      const scrollY = window.scrollY;
      const dScroll = scrollY - lastScrollY;
      lastScrollY = scrollY;

      /* Loin d'abord, proche ensuite — les cristaux passent devant */
      flakes.sort((a, b) => a.z - b.z);

      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (wind * (0.3 + f.z) + Math.sin(t * 0.001 * f.swayFreq + f.phase) * f.swayAmp) * dt;
        f.y -= dScroll * (0.15 + 0.85 * f.z);
        f.rot += f.rotSpeed * dt;

        if (f.y > h + 30) {
          f.y = -30;
          f.x = Math.random() * w;
        } else if (f.y < -70) {
          f.y = h + 24;
          f.x = Math.random() * w;
        }
        if (f.x > w + 40) f.x = -40;
        else if (f.x < -40) f.x = w + 40;

        ctx.globalAlpha = f.alpha;
        const s = f.size;
        if (f.sprite >= CRYSTAL) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(sprites[f.sprite], -s / 2, -s / 2, s, s);
          ctx.restore();
        } else {
          ctx.drawImage(sprites[f.sprite], f.x - s / 2, f.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      draw(dt, t);
      raf = requestAnimationFrame(loop);
    };

    seed();

    if (reduce) {
      draw(0, 0); // neige statique, sans animation
    } else {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        seed();
        if (reduce) draw(0, 0);
      });
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onResize);
    };
  }, [snow]);

  if (!snow) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  );
}
