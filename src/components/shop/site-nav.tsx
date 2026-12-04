"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/store/cart-store";

/* Navigation exacte de la référence : liens à gauche, check orange au
   centre, icônes carrées (recherche / compte / panier) à droite.       */

const LINKS = [
  { label: "E-Bikes", href: "#collection" },
  { label: "Bikes", href: "#collection" },
  { label: "Accessories", href: "#collection" },
  { label: "About", href: "#experience" },
];

function VoltLogo() {
  return (
    <svg
      viewBox="0 0 34 30"
      className="h-7 w-8 md:h-8 md:w-9"
      aria-label="Logo VOLT"
      role="img"
    >
      <path
        d="M6 14 L14 26 L29 4"
        fill="none"
        stroke="#ED5A28"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

  const dark = !scrolled; // au sommet : au-dessus du hero noir

  return (
    <>
      <motion.header
        initial={{ y: -60 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 130, damping: 18 }}
        className={`fixed top-0 inset-x-0 z-[60] transition-all duration-300 ${
          scrolled
            ? "bg-[#F4F1EB]/90 backdrop-blur-md border-b border-volt-ink/10 shadow-sm"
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
              className={`md:hidden p-2 -ml-2 transition-colors ${dark ? "text-white" : "text-volt-ink"}`}
            >
              <Menu className="h-5 w-5" />
            </button>
            <ul className="hidden md:flex items-center gap-7">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className={`text-[13.5px] font-medium tracking-wide transition-colors ${
                      dark
                        ? "text-white/90 hover:text-[#FD454C]"
                        : "text-volt-ink/80 hover:text-[#FD454C]"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Centre : logo checkmark orange */}
          <a
            href="#top"
            aria-label="Retour en haut"
            className="absolute left-1/2 -translate-x-1/2"
          >
            <VoltLogo />
          </a>

          {/* Droite : icônes carrées */}
          <div className="flex items-center gap-2 md:gap-2.5">
            <a
              href="#collection"
              aria-label="Rechercher un vélo"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] border transition-colors ${
                dark
                  ? "border-white/70 text-white hover:bg-white hover:text-black"
                  : "border-volt-ink/40 text-volt-ink hover:bg-volt-ink hover:text-white"
              }`}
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
              className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[7px] border transition-colors ${
                dark
                  ? "border-white/70 text-white hover:bg-white hover:text-black"
                  : "border-volt-ink/40 text-volt-ink hover:bg-volt-ink hover:text-white"
              }`}
            >
              <User className="h-[15px] w-[15px]" strokeWidth={2.2} />
            </button>
            <button
              onClick={openCart}
              aria-label={`Panier — ${count} article(s)`}
              className={`relative inline-flex h-8 w-8 items-center justify-center rounded-[7px] border transition-colors ${
                dark
                  ? "border-white/70 text-white hover:bg-white hover:text-black"
                  : "border-volt-ink/40 text-volt-ink hover:bg-volt-ink hover:text-white"
              }`}
            >
              <ShoppingBag className="h-[15px] w-[15px]" strokeWidth={2.2} />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 rounded-full bg-[#FD454C] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#060606]"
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
        <div className="fixed inset-0 z-[70] bg-[#060606] text-volt-cream flex flex-col md:hidden">
          <div className="flex items-center justify-between h-11 px-4 border-b border-volt-cream/10">
            <VoltLogo />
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
                  className="block py-3 font-display text-4xl uppercase text-volt-cream hover:text-[#FD454C] transition-colors"
                >
                  {link.label}
                </a>
              </motion.li>
            ))}
          </ul>
          <p className="px-8 pb-10 text-xs text-volt-cream/50">
            Conforme EN 15194 · Garantie 2 ans · Livraison Europe
          </p>
        </div>
      )}
    </>
  );
}
