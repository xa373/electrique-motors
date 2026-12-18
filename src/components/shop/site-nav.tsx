"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/store/cart-store";
import { BrandMark, LogoMark } from "./logo-mark";

/* Navigation électrique motors — fond noir, texte crème, liens à gauche,
   logo 3D au CENTRE (à la place du symbole V de la maquette), icônes
   carrées à droite. Le décor de Noël est permanent (pas de toggle).
   Perf : PAS de backdrop-blur sur mobile (re-floute chaque frame pendant
   le défilement au-dessus de la scène animée) — fond semi-opaque simple,
   le blur n'est conservé qu'au desktop. */

const LINKS = [
  { label: "E-Bikes", href: "#collection" },
  { label: "Bikes", href: "#collection" },
  { label: "Accessories", href: "#collection" },
  { label: "About", href: "#experience" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useCart((s) => s.items);
  const openCart = useCart((s) => s.openCart);
  const count = items.reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -60 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 130, damping: 18 }}
        className={`fixed top-0 inset-x-0 z-[60] transition-all duration-300 ${
          scrolled
            ? "bg-[#0d0d0d]/95 border-b border-white/10 shadow-sm md:bg-[#0d0d0d]/85 md:backdrop-blur-md"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Navigation principale"
          className="relative flex items-center justify-between h-11 md:h-12 px-4 md:px-8 max-w-[1697px] mx-auto"
        >
          {/* Gauche : burger + liens */}
          <div className="flex items-center gap-4 md:gap-7">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="md:hidden p-2 -ml-2 text-white transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <ul className="hidden md:flex items-center gap-7">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[13.5px] font-medium tracking-wide text-white/90 hover:text-[#F70211] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Centre : logo 3D — mobile = monogramme seul (place limitée),
              desktop = monogramme + mot-symbole */}
          <a
            href="#top"
            aria-label="Électrique Motors — retour en haut"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
          >
            <span className="flex md:hidden">
              <LogoMark className="h-6 w-auto" />
            </span>
            <span className="hidden md:flex">
              <BrandMark />
            </span>
          </a>

          {/* Droite : icônes carrées */}
          <div className="flex items-center gap-2 md:gap-2.5">
            <a
              href="#collection"
              aria-label="Rechercher un vélo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[7px] border border-white/70 text-white hover:bg-white hover:text-black transition-colors"
            >
              <Search className="h-[15px] w-[15px]" strokeWidth={2.2} />
            </a>
            <button
              onClick={() =>
                toast.info("Espace client", {
                  description: "Création de compte bientôt disponible — profitez du paiement invité.",
                })
              }
              aria-label="Mon compte"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[7px] border border-white/70 text-white hover:bg-white hover:text-black transition-colors"
            >
              <User className="h-[15px] w-[15px]" strokeWidth={2.2} />
            </button>
            <button
              onClick={openCart}
              aria-label={`Panier — ${count} article(s)`}
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-[7px] border border-white/70 text-white hover:bg-white hover:text-black transition-colors"
            >
              <ShoppingBag className="h-[15px] w-[15px]" strokeWidth={2.2} />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 rounded-full bg-[#F70211] text-white text-[10px] font-bold flex items-center justify-center border-2 border-black"
                >
                  {count}
                </motion.span>
              )}
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Menu mobile plein écran */}
      {menuOpen && (
        <div data-lenis-prevent className="fixed inset-0 z-[70] bg-[#060606] text-volt-cream flex flex-col md:hidden">
          <div className="flex items-center justify-between h-11 px-4 border-b border-volt-cream/10">
            <BrandMark compact />
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Fermer le menu"
              className="p-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="flex-1 flex flex-col justify-center gap-2 px-8">
            {LINKS.map((link, i) => (
              <motion.li
                key={link.label}
                initial={{ x: -40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.06 * i }}
              >
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 font-display text-4xl uppercase text-volt-cream hover:text-[#F70211] transition-colors"
                >
                  {link.label}
                </a>
              </motion.li>
            ))}
          </ul>
          <p className="px-8 pb-10 text-xs text-volt-cream/50">
            Électrique Motors · Garantie 2 ans · Livraison Europe
          </p>
        </div>
      )}
    </>
  );
}
