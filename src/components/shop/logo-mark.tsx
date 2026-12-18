/* ================================================================== */
/* LOGO ÉLECTRIQUE MOTORS — monogramme « V éclair » en rendu 3D.       */
/*                                                                     */
/* Deux barres chanfreinées (facette claire / facette sombre) forment  */
/* un V, fendues par un éclair crème — la vitesse et l'électricité.    */
/* Dégradés rouges + reflet spéculaire + ombre portée = profondeur     */
/* 3D sans texture bitmap. 100 % vectoriel, un seul fichier partagé.   */
/*                                                                     */
/* Les IDs de dégradés sont volontairement uniques et stables :        */
/* toutes les instances du logo partagent les mêmes définitions,       */
/* donc aucune collision visible (même rendu partout).                 */
/* ================================================================== */

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 60"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 5px 9px rgba(247,2,17,0.38))" }}
    >
      <defs>
        {/* Facette gauche — côté lumière */}
        <linearGradient id="ecm-logo-light" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#FF6A71" />
          <stop offset="0.42" stopColor="#F70211" />
          <stop offset="1" stopColor="#B80210" />
        </linearGradient>
        {/* Facette droite — côté ombre */}
        <linearGradient id="ecm-logo-dark" x1="0.4" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D90412" />
          <stop offset="0.55" stopColor="#A8010B" />
          <stop offset="1" stopColor="#6E0107" />
        </linearGradient>
        {/* Reflet spéculaire balayant la facette claire */}
        <linearGradient id="ecm-logo-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Barre gauche du V (chanfrein bas = profondeur) */}
      <path d="M9 4 H23 L40 52 H26 Z" fill="url(#ecm-logo-light)" />
      {/* Barre droite du V — plus sombre, chevauche la gauche au sommet */}
      <path d="M55 4 H41 L24 52 L38 52 Z" fill="url(#ecm-logo-dark)" />
      {/* Chanfrein du sommet du V — joint les deux barres */}
      <path d="M26 52 L38 52 L36 56 L28 56 Z" fill="#8F0109" />

      {/* Éclair BLANC fendant le V — lumineux, jamais assombri :
          une ombre noire superposée le rendait gris/noir sur fond sombre.
          Le dégradé rouge du V suffit comme contraste. */}
      <path
        d="M36 6 L27 28 L33.5 28 L26.5 44 L41 24 L33.8 24 L40.5 6 Z"
        fill="#FFFFFF"
      />

      {/* Reflets spéculaires — arêtes supérieures */}
      <path d="M9 4 H23 L21.5 8 H12 Z" fill="url(#ecm-logo-shine)" />
      <path d="M55 4 H41 L42.5 8 H51 Z" fill="url(#ecm-logo-shine)" opacity="0.7" />
      {/* Fine arête lumineuse sur la barre gauche */}
      <path d="M23 4 L40 52 L37.6 52 L21.4 4 Z" fill="#FFB3B6" opacity="0.4" />
    </svg>
  );
}

/* Mot-symbole complet : monogramme + « ÉlectriqueMotors » */
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="h-6 w-auto md:h-7" />
      <span
        className={`font-display uppercase leading-none tracking-wide text-white whitespace-nowrap ${
          compact ? "text-lg" : "text-[15px] md:text-xl"
        }`}
      >
        Électrique<span className="text-[#F70211]">Motors</span>
      </span>
    </span>
  );
}
