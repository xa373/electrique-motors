"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cartSubtotal, useCart } from "@/store/cart-store";
import { formatEur } from "./collection-grid";

const FREE_SHIPPING_THRESHOLD = 499;

export function CartDrawer() {
  const { items, isOpen, closeCart, setQty, removeItem, clear, lastOrder, setLastOrder } =
    useCart();
  const [form, setForm] = useState({ email: "", fullName: "", address: "" });
  const [submitting, setSubmitting] = useState(false);
  const [stripeBusy, setStripeBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 29;
  const missing = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            slug: i.slug,
            name: i.name,
            priceEur: i.priceEur,
            qty: i.qty,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Erreur lors de la commande");
      }
      setLastOrder({ id: data.orderId, totalEur: data.totalEur });
      clear();
      toast.success("Commande confirmée !");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur inconnue";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  /* Paiement carte via Stripe Checkout — branche { items: [{ slug, qty }] } de /api/checkout. */
  async function handleStripeCheckout() {
    setError(null);
    setStripeBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (res.status === 501 || data.configured === false) {
        toast.info(
          "Paiement Stripe pas encore activé — utilisez le bouton Commander, vous serez contacté."
        );
        return;
      }
      if (typeof data.url === "string") {
        window.location.href = data.url;
        return;
      }
      toast.error(data.error ?? "Erreur de connexion — réessayez.");
    } catch {
      toast.error("Erreur de connexion — réessayez.");
    } finally {
      setStripeBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Panier">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="absolute right-0 top-0 h-full w-full sm:w-[440px] bg-[#0f0e0c] border-l border-white/10 flex flex-col"
          >
            {/* En-tête */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h2 className="font-display uppercase text-2xl text-volt-cream flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-volt-emerald" />
                Panier
                {items.length > 0 && (
                  <span className="text-sm text-white/50 font-sans font-medium">
                    ({items.reduce((n, i) => n + i.qty, 0)})
                  </span>
                )}
              </h2>
              <button
                onClick={closeCart}
                aria-label="Fermer le panier"
                className="h-9 w-9 flex items-center justify-center bg-white text-black hover:bg-volt-emerald hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {lastOrder ? (
              /* Confirmation de commande */
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 14 }}
                >
                  <CheckCircle2 className="h-16 w-16 text-volt-emerald" />
                </motion.span>
                <p className="font-display uppercase text-3xl text-volt-cream">Merci !</p>
                <p className="text-sm text-white/60 leading-relaxed">
                  Commande <span className="font-bold text-volt-cream">{lastOrder.id}</span>{" "}
                  confirmée pour un total de{" "}
                  <span className="font-bold text-volt-cream">
                    {formatEur(lastOrder.totalEur)}
                  </span>
                  . Un email de confirmation avec votre facture TVA vous a été envoyé.
                </p>
                <button
                  onClick={() => {
                    setLastOrder(null);
                    closeCart();
                  }}
                  className="mt-2 bg-volt-emerald text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
                >
                  Continuer mes achats
                </button>
              </div>
            ) : items.length === 0 ? (
              /* Panier vide */
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
                <ShoppingBag className="h-14 w-14 text-white/15" strokeWidth={1.2} />
                <p className="font-display uppercase text-2xl text-volt-cream">
                  Votre panier est vide
                </p>
                <p className="text-sm text-white/60">
                  Découvrez la collection : fat bikes, pliants et accessoires certifiés CE.
                </p>
                <button
                  onClick={closeCart}
                  className="mt-2 bg-volt-emerald text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
                >
                  Voir la collection
                </button>
              </div>
            ) : (
              <>
                {/* Progression livraison offerte */}
                <div className="px-5 pt-4">
                  <div className="bg-white/[0.05] border border-white/10 p-3.5">
                    <p className="flex items-center gap-2 text-xs text-volt-cream mb-2">
                      <Truck className="h-4 w-4 text-volt-emerald" />
                      {missing > 0 ? (
                        <span>
                          Plus que{" "}
                          <strong className="text-volt-emerald">{formatEur(missing)}</strong>{" "}
                          pour la livraison offerte
                        </span>
                      ) : (
                        <span className="font-semibold text-volt-emerald">
                          Livraison offerte sur cette commande !
                        </span>
                      )}
                    </p>
                    <div className="h-1.5 w-full bg-white/10 overflow-hidden">
                      <motion.div
                        className="h-full bg-volt-emerald"
                        animate={{ width: `${progress}%` }}
                        transition={{ type: "spring", stiffness: 90, damping: 20 }}
                      />
                    </div>
                  </div>
                </div>

                {/* Articles */}
                <div data-lenis-prevent className="flex-1 overflow-y-auto volt-scrollbar px-5 py-4 space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.slug}
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ type: "spring", stiffness: 200, damping: 24 }}
                        className="flex gap-3 bg-white/[0.05] border border-white/10 p-3"
                      >
                        <div className="relative h-20 w-24 shrink-0 bg-white overflow-hidden">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="96px"
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display uppercase text-base text-volt-cream leading-tight truncate">
                              {item.name}
                            </p>
                            <button
                              onClick={() => removeItem(item.slug)}
                              aria-label={`Retirer ${item.name}`}
                              className="text-white/50 hover:text-volt-emerald transition-colors p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {item.colorName && (
                            <p className="text-[11px] text-white/50 mt-0.5">
                              Finition : {item.colorName}
                            </p>
                          )}
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center border border-white/20 bg-white/[0.06]">
                              <button
                                onClick={() => setQty(item.slug, item.qty - 1)}
                                aria-label="Diminuer"
                                className="h-7 w-7 flex items-center justify-center hover:bg-white/10"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                              <button
                                onClick={() => setQty(item.slug, item.qty + 1)}
                                aria-label="Augmenter"
                                className="h-7 w-7 flex items-center justify-center hover:bg-white/10"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <p className="text-sm font-bold text-volt-cream">
                              {formatEur(item.priceEur * item.qty)}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Checkout */}
                <div className="border-t border-white/10 px-5 py-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">Sous-total</span>
                    <span className="font-bold text-volt-cream">{formatEur(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">Livraison UE</span>
                    <span className={shipping === 0 ? "font-bold text-volt-emerald" : "font-bold text-volt-cream"}>
                      {shipping === 0 ? "Offerte" : formatEur(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5">
                    <span className="text-sm font-semibold text-volt-cream">Total TTC</span>
                    <span className="font-display text-xl text-volt-cream">
                      {formatEur(subtotal + shipping)}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/50 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-volt-emerald" />
                    TVA 20 % incluse · Droit de rétractation 14 jours
                  </p>

                  <form onSubmit={handleCheckout} className="space-y-2.5 pt-1">
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      aria-label="Email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-11 px-4 bg-white text-black border border-transparent text-sm outline-none focus:border-volt-emerald transition-colors"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Nom complet"
                      aria-label="Nom complet"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full h-11 px-4 bg-white text-black border border-transparent text-sm outline-none focus:border-volt-emerald transition-colors"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Adresse de livraison (UE)"
                      aria-label="Adresse de livraison"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full h-11 px-4 bg-white text-black border border-transparent text-sm outline-none focus:border-volt-emerald transition-colors"
                    />
                    {error && <p className="text-xs text-volt-emerald">{error}</p>}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 bg-volt-emerald text-white text-sm font-bold uppercase tracking-widest py-3.5 hover:bg-white hover:text-black transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      {submitting ? "Traitement…" : `Commander — ${formatEur(subtotal + shipping)}`}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={handleStripeCheckout}
                    disabled={submitting || stripeBusy}
                    className="w-full flex items-center justify-center gap-2 border border-white/25 text-volt-cream text-sm font-semibold uppercase tracking-widest py-3.5 hover:bg-white hover:text-black transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {stripeBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    {stripeBusy ? "Redirection…" : "Payer par carte (Stripe)"}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
