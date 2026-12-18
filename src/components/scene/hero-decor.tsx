"use client";

/* ================================================================== */
/* DÉCOR NOËL DU HÉROS — assets du pack SVG fourni (public/decor).     */
/*                                                                     */
/* Placement inspiré de la maquette de référence :                     */
/*   • branche d'avant-plan + boules suspendues  → coin haut-gauche    */
/*   • grand nœud satin + guirlande suspendue    → haut-droite         */
/*   • GRAND SAPIN  → zone NOIRE de gauche (ancré à droite de cette   */
/*     zone, coupé par le bord gauche si besoin — profondeur)          */
/*   • cadeau blanc + cadeau noir + lanterne     → droite, au sol,     */
/*     côte à côte (blanc juste à côté du noir, y compris en mobile)   */
/*   • houx au nœud                              → coin bas-gauche     */
/*   • neige au sol                              → sous le décor posé  */
/*                                                                     */
/* Ancrage du sapin : positionné par la DROITE (right) — son bord      */
/* droit reste toujours dans la partie noire (la 1ʳᵉ bande rouge       */
/* commence à 22,69 % en desktop, ~16 % en mobile après zoom caméra),  */
/* quel que soit la largeur d'écran. Il déborde à gauche = coupé par   */
/* le cadre, effet d'avant-plan voulu.                                 */
/*                                                                     */
/* Perspective préservée :                                             */
/*   • les éléments AU SOL sont posés entre 4,5 % et 9 % du bas —      */
/*     leur taille décroît avec la distance, ombre de contact incluse ;*/
/*   • le vélo (z-20) reste l'élément le plus proche ;                 */
/*   • les éléments suspendus tombent du ciel, indépendants du sol.    */
/*                                                                     */
/* Perf : les 5 fichiers vectoriels lourds (680–7 600 tracés) sont     */
/* servis en WebP transparent @2x — rendu identique, décodage 3× plus  */
/* léger ; les petits SVG restent vectoriels.                          */
/* ================================================================== */

/* <img> décoratif : ratio intrinsèque réservé (zéro layout shift),
   décodage async, non interactif. */
function DecorImg({
  src,
  w,
  h,
  className,
  style,
}: {
  src: string;
  w: number;
  h: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <img
      src={src}
      width={w}
      height={h}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      className={`pointer-events-none select-none ${className ?? ""}`}
      style={style}
    />
  );
}

/* — Assets — */
const TREE = { src: "/decor/tree-lit.webp", w: 800, h: 1200 };
const BRANCH_FG = { src: "/decor/branch-foreground.webp", w: 760, h: 633 };
const GARLAND = { src: "/decor/branch-garland.webp", w: 940, h: 400 };
const BOW_HOLLY = { src: "/decor/bow-holly.webp", w: 520, h: 550 };
const SPRIG = { src: "/decor/sprig-snow.webp", w: 490, h: 280 };
const BOW_RED = { src: "/decor/01-noeud-satin-rouge.svg", w: 220, h: 185 };
const BAUBLE_RED = { src: "/decor/06-boule-noel-rouge.svg", w: 200, h: 205 };
const BAUBLE_GLOW = { src: "/decor/07-boule-lumineuse-flocon.svg", w: 240, h: 265 };
const GIFT_BLACK = { src: "/decor/08-cadeau-noir-ruban-rouge.svg", w: 270, h: 245 };
const GIFT_WHITE = { src: "/decor/09-cadeau-blanc-ruban-rouge.svg", w: 270, h: 245 };
const LANTERN = { src: "/decor/10-lanterne-de-noel.svg", w: 240, h: 290 };
const GROUND_SNOW = { src: "/decor/12-neige-au-sol.svg", w: 720, h: 140 };

/* Ombre de contact elliptique — ancre les éléments posés au sol */
function ContactShadow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute rounded-[100%] bg-black/70 blur-md ${className ?? ""}`}
    />
  );
}

export function HeroDecor() {
  return (
    <>
      {/* ——— Neige au sol (sous le décor posé, jamais sur les bandes) ——— */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[8]">
        <DecorImg
          {...GROUND_SNOW}
          className="absolute bottom-[6.8%] left-[-2%] w-[30%] opacity-55 md:bottom-[7%] md:left-[0.5%] md:w-[28%]"
        />
        <DecorImg
          {...GROUND_SNOW}
          className="absolute bottom-[4.4%] right-[-2%] w-[30%] opacity-50 md:bottom-[4.6%] md:right-[1%] md:w-[26%]"
        />
      </div>

      {/* ——— Ciel : branche d'avant-plan + boules suspendues (gauche) ——— */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[9]">
        {/* Branche enneigée qui entre par le coin haut-gauche — visible
            aussi sur mobile (coupée par les bords, avant-plan) */}
        <DecorImg
          {...BRANCH_FG}
          className="absolute left-[-7%] top-[-3.5%] w-[48%] opacity-95 md:left-[-3%] md:top-[-3.5%] md:w-[30%]"
          style={{ transform: "rotate(14deg)", filter: "drop-shadow(0 10px 22px rgba(0,0,0,0.5))" }}
        />
        {/* Boules suspendues, balancement doux (origine = attache) */}
        <DecorImg
          {...BAUBLE_RED}
          className="ecm-sway absolute left-[13%] top-[-1.5%] w-[8%] md:left-[14%] md:w-[6.5%]"
          style={{ transformOrigin: "50% 0%" }}
        />
        <DecorImg
          {...BAUBLE_RED}
          className="ecm-sway absolute left-[23%] top-[1%] w-[6.5%] md:left-[22%] md:w-[5.5%]"
          style={{ transformOrigin: "50% 0%", animationDelay: "1.3s" }}
        />
        <DecorImg
          {...BAUBLE_GLOW}
          className="ecm-breathe absolute left-[31%] top-[2.5%] w-[9%] md:left-[28.5%] md:w-[7%]"
          style={{ transformOrigin: "50% 0%" }}
        />
      </div>

      {/* ——— Ciel : grand nœud satin + guirlande suspendue (droite) ——— */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[9]">
        <DecorImg
          {...BOW_RED}
          className="absolute right-[-6%] top-[-4%] w-[34%] md:right-[-3.5%] md:w-[23%]"
          style={{
            transform: "rotate(6deg)",
            filter: "drop-shadow(0 12px 26px rgba(0,0,0,0.55))",
          }}
        />
        <DecorImg
          {...GARLAND}
          className="ecm-sway-soft absolute right-[3%] top-[11%] w-[46%] md:right-[5%] md:top-[12.5%] md:w-[34%]"
          style={{ transformOrigin: "80% 10%" }}
        />
      </div>

      {/* ——— Sol gauche : GRAND SAPIN dans la zone noire + rameau ——— */}
      {/* Le sapin est ancré par la DROITE : son bord droit reste dans la
          partie noire (≈22 % desktop / ≈16 % mobile) et il déborde du bord
          gauche → coupé par le cadre, profondeur d'avant-plan. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[12]">
        <ContactShadow className="bottom-[8.2%] left-[-3%] w-[18%] md:left-[2%] md:w-[16%]" />
        <ContactShadow className="bottom-[6.4%] left-[9%] w-[13%] opacity-70 md:left-[4%] md:w-[11%]" />
        <DecorImg
          {...TREE}
          className="absolute bottom-[8.6%] right-[84%] w-[42%] md:bottom-[8.8%] md:right-[77.8%] md:h-[46%] md:w-auto"
        />
        <DecorImg
          {...SPRIG}
          className="absolute bottom-[6.6%] left-[9.5%] w-[14%] opacity-90 md:bottom-[7.4%] md:left-[5%] md:w-[12%]"
          style={{ transform: "rotate(-6deg)" }}
        />
      </div>

      {/* ——— Coin bas-gauche : houx au nœud, légèrement flou (avant-plan) ——— */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[13]">
        <DecorImg
          {...BOW_HOLLY}
          className="absolute bottom-[-5.5%] left-[-8%] w-[26%] opacity-95 md:bottom-[-5%] md:left-[-4.5%] md:w-[18%]"
          style={{ transform: "rotate(10deg)", filter: "blur(0.6px)" }}
        />
      </div>

      {/* ——— Sol droit : lanterne + cadeau blanc À CÔTÉ du cadeau noir ——— */}
      {/* Mobile : blanc (55–70 %) • noir (69,5–86,5 %) • lanterne (88–99 %).
          Desktop : blanc reste à gauche près du sapin, lanterne devant. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[16]">
        {/* Halo chaud de la lanterne */}
        <div
          className="ecm-breathe absolute bottom-[3.8%] right-[-1%] h-[16%] w-[16%] rounded-full md:bottom-[4.5%] md:right-[23.5%] md:h-[18%] md:w-[18%]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,177,92,0.28) 0%, rgba(255,177,92,0.08) 45%, transparent 72%)",
            filter: "blur(6px)",
          }}
        />
        <ContactShadow className="bottom-[4.9%] right-[14%] w-[18%] md:right-[15%]" />
        <ContactShadow className="bottom-[5.6%] right-[30%] w-[14%] h-2.5 opacity-70 md:bottom-[4.9%] md:right-[28%] md:w-[9%]" />
        <ContactShadow className="bottom-[4.7%] right-[-0.5%] w-[12%] h-2 opacity-60 md:hidden" />
        <DecorImg
          {...LANTERN}
          className="absolute bottom-[4.9%] right-[0.8%] w-[11.5%] md:bottom-[5.6%] md:right-[27.5%] md:h-[14%] md:w-auto"
        />
        {/* Cadeau blanc — mobile : juste À CÔTÉ du cadeau noir ;
            desktop : au pied du sapin, à gauche */}
        <DecorImg
          {...GIFT_WHITE}
          className="absolute bottom-[5.8%] right-[30%] w-[14%] md:bottom-[8.4%] md:right-auto md:left-[20%] md:h-[10.5%] md:w-auto"
        />
        <DecorImg
          {...GIFT_BLACK}
          className="absolute bottom-[5.2%] right-[13.5%] w-[17%] md:bottom-[5.2%] md:right-[14%] md:h-[12.5%] md:w-auto"
        />
        <DecorImg
          {...SPRIG}
          className="absolute bottom-[4.8%] right-[46%] w-[11%] opacity-90 md:bottom-[4.8%] md:right-[34.5%] md:w-[10%]"
          style={{ transform: "rotate(8deg)" }}
        />
      </div>
    </>
  );
}
