"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  BatteryCharging,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { useCart } from "@/store/cart-store";
import { formatEur } from "./collection-grid";

export function QuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const [colorIndex, setColorIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const addItem = useCart((s) => s.addItem);

  function handleAdd() {
    addItem(
      {
        slug: product.slug,
        name: product.name,
        tagline: product.tagline,
        priceEur: product.priceEur,
        image: product.image,
        colorName: product.colors[colorIndex]?.name,
      },
      qty
    );
    toast.success(`${product.name} × ${qty} ajouté au panier`);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Aperçu produit — ${product.name}`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-volt-ink/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        className="relative bg-volt-cream w-full sm:max-w-4xl max-h-[92svh] overflow-hidden border border-volt-ink/15 shadow-2xl flex flex-col"
      >
        <button
          onClick={onClose}
          aria-label="Fermer l'aperçu"
          className="absolute top-4 right-4 z-20 h-9 w-9 flex items-center justify-center bg-volt-ink text-volt-cream hover:bg-volt-emerald transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-2 overflow-y-auto volt-scrollbar">
          {/* Visuel */}
          <div className="relative bg-volt-cream-deep/50 min-h-[280px] md:min-h-[480px]">
            <motion.div
              key={colorIndex}
              initial={{ scale: 0.94, opacity: 0.5, rotate: -1.5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 18 }}
              className="absolute inset-4 md:inset-8"
            >
              <Image
                src={product.image}
                alt={`${product.name} — ${product.colors[colorIndex]?.name ?? ""}`}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-contain"
                style={{ filter: product.colors[colorIndex]?.filter ?? "none" }}
              />
            </motion.div>

            {/* Sélecteur de couleur */}
            {product.colors.length > 1 && (
              <div className="absolute bottom-4 left-4 flex gap-2 z-10">
                {product.colors.map((c, i) => (
                  <button
                    key={c.name}
                    onClick={() => setColorIndex(i)}
                    aria-label={`Couleur ${c.name}`}
                    aria-pressed={colorIndex === i}
                    className={`h-8 px-3 flex items-center gap-1.5 text-[11px] font-semibold border transition-all ${
                      colorIndex === i
                        ? "bg-volt-ink text-volt-cream border-volt-ink"
                        : "bg-white/90 text-volt-ink border-volt-ink/20 hover:border-volt-ink"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-volt-ink/20"
                      style={{
                        background:
                          c.filter === "none"
                            ? product.accentColor
                            : `color-mix(in srgb, ${product.accentColor} 55%, #888)`,
                      }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Infos */}
          <div className="p-6 md:p-8 flex flex-col gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-volt-emerald mb-2">
                {product.category === "accessory" ? "Accessoire certifié" : "E-Bike certifié EPAC"}
              </p>
              <h3 className="font-display uppercase text-3xl md:text-4xl text-volt-ink leading-[0.95]">
                {product.name}
              </h3>
              <p className="mt-2 text-sm text-volt-smoke">{product.tagline}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl text-volt-ink">
                {formatEur(product.priceEur)}
              </span>
              {product.compareAtEur && (
                <span className="text-sm text-volt-smoke line-through">
                  {formatEur(product.compareAtEur)}
                </span>
              )}
              <span className="text-[11px] text-volt-smoke ml-auto">TVA incluse</span>
            </div>

            {/* Chiffres clés */}
            {product.motorPowerW > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: Zap, value: `${product.motorPowerW} W`, label: "Moteur nominal" },
                  { icon: BatteryCharging, value: `${product.rangeKm} km`, label: "Autonomie" },
                  { icon: Truck, value: "48/72 h", label: "Expédition UE" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="bg-volt-paper border border-volt-ink/10 px-3 py-2.5 text-center"
                  >
                    <s.icon className="h-4 w-4 text-volt-emerald mx-auto mb-1" />
                    <p className="text-sm font-bold text-volt-ink leading-none">{s.value}</p>
                    <p className="text-[10px] text-volt-smoke mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-sm leading-relaxed text-volt-ink/80 max-h-28 overflow-y-auto volt-scrollbar pr-1">
              {product.description}
            </p>

            {/* Specs */}
            <div className="border border-volt-ink/10 bg-volt-paper max-h-40 overflow-y-auto volt-scrollbar">
              <table className="w-full text-xs">
                <tbody>
                  {product.specs.map((s) => (
                    <tr key={s.label} className="border-b border-volt-ink/8 last:border-0">
                      <td className="py-2 px-3 font-semibold text-volt-ink whitespace-nowrap align-top">
                        {s.label}
                      </td>
                      <td className="py-2 px-3 text-volt-smoke">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Conformité UE */}
            <div className="flex flex-wrap gap-1.5">
              {product.compliance.map((c) => (
                <span
                  key={c.code}
                  title={c.detail}
                  className="flex items-center gap-1 bg-volt-sage/25 border border-volt-sage/50 text-volt-ink text-[10px] font-bold tracking-wide px-2 py-1"
                >
                  <Check className="h-3 w-3 text-volt-emerald" strokeWidth={3} />
                  {c.code}
                </span>
              ))}
            </div>

            {/* Quantité + CTA */}
            <div className="flex gap-3 mt-1">
              <div className="flex items-center border border-volt-ink/25 bg-volt-paper">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Diminuer la quantité"
                  className="h-11 w-10 flex items-center justify-center hover:bg-volt-cream-deep/60"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  aria-label="Augmenter la quantité"
                  className="h-11 w-10 flex items-center justify-center hover:bg-volt-cream-deep/60"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                className="flex-1 flex items-center justify-center gap-2 bg-volt-ink text-volt-cream text-sm font-semibold uppercase tracking-widest py-3.5 hover:bg-volt-emerald transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                Ajouter — {formatEur(product.priceEur * qty)}
              </button>
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-volt-smoke">
              <ShieldCheck className="h-3.5 w-3.5 text-volt-emerald" />
              Garantie légale 2 ans · Retours 14 jours · Livraison offerte dès 499 €
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
