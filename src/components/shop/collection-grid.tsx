"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Eye, Plus, ShieldCheck, Zap, Gauge, BatteryCharging } from "lucide-react";
import { toast } from "sonner";
import { parseProduct, type Product } from "@/lib/types";
import { useCart } from "@/store/cart-store";
import { QuickView } from "./quick-view";

const FILTERS = [
  { id: "all", label: "Tout" },
  { id: "fat", label: "Tout-terrain" },
  { id: "city", label: "Urbains" },
  { id: "folding", label: "Pliants" },
  { id: "cargo", label: "Cargo" },
  { id: "moto", label: "Motos & Cross" },
  { id: "snow", label: "Neige" },
  { id: "accessory", label: "Accessoires" },
];

function formatEur(v: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: v % 1 === 0 ? 0 : 2,
  }).format(v);
}

function ProductCard({
  product,
  index,
  onQuickView,
}: {
  product: Product;
  index: number;
  onQuickView: (p: Product) => void;
}) {
  const addItem = useCart((s) => s.addItem);
  const cardRef = useRef<HTMLDivElement>(null);

  // Inclinaison 3D type prototype Figma
  const rX = useMotionValue(0);
  const rY = useMotionValue(0);
  const rotateX = useSpring(rX, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(rY, { stiffness: 260, damping: 22 });

  function handleMove(e: React.MouseEvent) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rY.set(px * 13);
    rX.set(-py * 11);
  }

  function handleLeave() {
    rX.set(0);
    rY.set(0);
  }

  function handleAdd(e: React.MouseEvent) {
    e.stopPropagation();
    addItem(
      {
        slug: product.slug,
        name: product.name,
        tagline: product.tagline,
        priceEur: product.priceEur,
        image: product.image,
        colorName: product.colors[0]?.name,
      },
      1
    );
    toast.success(`${product.name} ajouté au panier`, {
      description: "Livraison offerte dès 499 € · TVA incluse",
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: (index % 3) * 0.09, type: "spring", stiffness: 90, damping: 18 }}
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={() => onQuickView(product)}
        style={{ rotateX, rotateY, transformPerspective: 1000, transformStyle: "preserve-3d" }}
        className="group cursor-pointer bg-[#101010] border border-white/10 shadow-[0_1px_0_0_rgba(255,255,255,0.04)] hover:shadow-[0_24px_60px_-18px_rgba(253,69,76,0.3)] transition-shadow duration-300"
      >
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.04]">
          <motion.div
            className="absolute inset-3 flex items-center justify-center"
            style={{ transform: "translateZ(46px)", transformStyle: "preserve-3d" }}
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-contain transition-transform duration-500 group-hover:scale-[1.06]"
            />
          </motion.div>

          <div className="absolute top-3 left-3 flex gap-1.5">
            {product.motorPowerW > 0 ? (
              <span className="flex items-center gap-1 bg-white text-black text-[10px] font-bold tracking-wider px-2 py-1">
                <Zap className="h-3 w-3 text-[#F70211]" /> {product.motorPowerW} W
              </span>
            ) : (
              <span className="flex items-center gap-1 bg-white text-black text-[10px] font-bold tracking-wider px-2 py-1">
                <ShieldCheck className="h-3 w-3 text-[#F70211]" /> CERTIFIÉ CE
              </span>
            )}
            {product.maxSpeedKmh > 25 && (
              <span className="flex items-center gap-1 bg-[#F70211] text-white text-[10px] font-bold tracking-wider px-2 py-1">
                <Gauge className="h-3 w-3" /> HORS ROUTE
              </span>
            )}
            {product.maxSpeedKmh > 0 && (
              <span className="flex items-center gap-1 bg-volt-emerald text-white text-[10px] font-bold tracking-wider px-2 py-1">
                <Gauge className="h-3 w-3" /> {product.maxSpeedKmh} KM/H
              </span>
            )}
          </div>

          {product.compareAtEur && (
            <span className="absolute top-3 right-3 bg-white border border-white/20 text-[#c22730] text-[10px] font-bold tracking-wider px-2 py-1">
              -{Math.round((1 - product.priceEur / product.compareAtEur) * 100)}%
            </span>
          )}

          {/* Aperçu rapide au survol */}
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-white border border-white/10 text-black text-xs font-semibold px-3 py-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <Eye className="h-3.5 w-3.5" /> Aperçu
          </span>
        </div>

        {/* Contenu */}
        <div className="p-5 flex flex-col gap-2.5" style={{ transform: "translateZ(30px)" }}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl md:text-2xl uppercase tracking-wide text-volt-cream leading-tight">
              {product.name}
            </h3>
            <div className="text-right shrink-0">
              <p className="font-display text-xl text-volt-cream leading-none">
                {formatEur(product.priceEur)}
              </p>
              {product.compareAtEur && (
                <p className="text-xs text-white/40 line-through mt-0.5">
                  {formatEur(product.compareAtEur)}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm text-white/60 leading-relaxed line-clamp-2">
            {product.tagline}
          </p>

          <div className="flex items-center gap-2 text-[11px] text-white/55">
            <ShieldCheck
              className={`h-3.5 w-3.5 shrink-0 ${
                product.maxSpeedKmh > 25 ? "text-[#F70211]" : "text-volt-emerald"
              }`}
            />
            <span className="truncate">
              {product.maxSpeedKmh > 25
                ? "Véhicule hors route — usage privé uniquement"
                : product.motorPowerW > 0
                  ? `Assistance 25 km/h · jusqu'à ${product.rangeKm} km`
                  : "Garantie 2 ans · TVA incluse"}
            </span>
          </div>

          <div className="flex gap-2 mt-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="flex-1 border border-white/25 text-volt-cream text-xs font-semibold uppercase tracking-widest py-2.5 hover:bg-white hover:text-black transition-colors"
            >
              Détails
            </button>
            <button
              onClick={handleAdd}
              aria-label={`Ajouter ${product.name} au panier`}
              className="flex items-center gap-1.5 bg-volt-emerald text-white text-xs font-semibold uppercase tracking-widest px-4 py-2.5 hover:bg-white hover:text-black transition-colors"
            >
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-[#101010] border border-white/10 animate-pulse">
      <div className="aspect-[4/3] bg-white/[0.06]" />
      <div className="p-5 flex flex-col gap-3">
        <div className="h-6 w-2/3 bg-white/10 rounded" />
        <div className="h-4 w-full bg-white/10 rounded" />
        <div className="h-4 w-1/2 bg-white/10 rounded" />
        <div className="h-10 w-full bg-white/10 rounded mt-2" />
      </div>
    </div>
  );
}

export function CollectionGrid() {
  const [raw, setRaw] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [quickView, setQuickView] = useState<Product | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.success) {
          setRaw((data.products as Record<string, unknown>[]).map(parseProduct));
        } else {
          setError(data.error ?? "Erreur inconnue");
        }
      })
      .catch(() => !cancelled && setError("Impossible de charger la collection"));
    return () => {
      cancelled = true;
    };
  }, []);

  const products = useMemo(
    () => (raw ?? []).filter((p) => filter === "all" || p.category === filter),
    [raw, filter]
  );

  return (
    <section
      id="collection"
      data-scene="collection"
      className="scroll-mt-20 relative py-20 md:py-28 px-4 md:px-10"
    > {/* fond transparent : la PerspectiveScene inverse rouge/noir derrière */}
      <div className="max-w-[1400px] mx-auto">
        {/* En-tête */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-volt-emerald mb-3">
              02 — La Boutique
            </p>
            <h2 className="font-display uppercase text-volt-cream leading-[0.9] text-[clamp(2.6rem,6.5vw,5.5rem)]">
              La collection
            </h2>
            <p className="mt-3 max-w-lg text-sm md:text-base text-white/60">
              Fat bikes, VTTAE, cargo, pliants, motos et accessoires. Nos
              vélos électriques (EPAC) coupent leur assistance à 25 km/h —
              aucun permis ni immatriculation requis. Les motos, dirt bikes
              et snow scooters sont des véhicules hors route, réservés à
              l&apos;usage privé.
            </p>
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer les produits">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-widest border transition-all duration-200 ${
                  filter === f.id
                    ? "bg-white text-black border-white"
                    : "bg-transparent text-white/70 border-white/30 hover:border-white hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Grille */}
        {error ? (
          <p className="text-center py-20 text-white/60">{error}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
            {!raw
              ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
              : products.map((p, i) => (
                  <ProductCard key={p.slug} product={p} index={i} onQuickView={setQuickView} />
                ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {quickView && (
          <QuickView product={quickView} onClose={() => setQuickView(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

export { formatEur };
