import { db } from "@/lib/db";
import { z } from "zod";

const checkoutSchema = z.object({
  email: z.string().email("Email invalide"),
  fullName: z.string().min(2, "Nom requis"),
  address: z.string().min(5, "Adresse requise"),
  items: z
    .array(
      z.object({
        slug: z.string(),
        name: z.string(),
        priceEur: z.number().positive(),
        qty: z.number().int().min(1),
      })
    )
    .min(1, "Panier vide"),
});

/* Paiement carte (Stripe Checkout) : panier minimal { items: [{ slug, qty }] }. */
const stripeItemsSchema = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        qty: z.number().int().min(1),
      })
    )
    .min(1, "Panier vide"),
});

type CheckoutLineItem = {
  quantity: number;
  price_data: {
    currency: "eur";
    unit_amount: number;
    product_data: { name: string };
  };
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const hasEmail = isRecord(body) && "email" in body;

    const parsed = checkoutSchema.safeParse(body);
    if (parsed.success) {
      const { email, fullName, address, items } = parsed.data;
      const totalEur = items.reduce((sum, i) => sum + i.priceEur * i.qty, 0);
      // Livraison offerte au-dessus de 499 €, sinon 29 € (expédition UE)
      const shipping = totalEur >= 499 ? 0 : 29;

      const order = await db.order.create({
        data: {
          email,
          fullName,
          address,
          items: JSON.stringify({ items, shipping }),
          totalEur: Math.round((totalEur + shipping) * 100) / 100,
          status: "confirmed",
        },
      });

      return Response.json({
        success: true,
        orderId: order.id,
        totalEur: order.totalEur,
        shipping,
      });
    }

    const stripeParsed = stripeItemsSchema.safeParse(body);
    if (!hasEmail && stripeParsed.success) {
      const { items } = stripeParsed.data;
      const slugs = items.map((i) => i.slug);
      const products = await db.product.findMany({
        where: { slug: { in: slugs } },
      });
      const bySlug = new Map(products.map((p) => [p.slug, p]));

      const lines: CheckoutLineItem[] = [];
      let totalEur = 0;
      for (const item of items) {
        const product = bySlug.get(item.slug);
        if (!product) {
          return Response.json(
            { success: false, error: `Produit introuvable : ${item.slug}` },
            { status: 400 }
          );
        }
        if (product.stock < 1) {
          return Response.json(
            { success: false, error: `Rupture de stock : ${product.name}` },
            { status: 400 }
          );
        }
        // Quantité bornée au stock réel ; prix serveur uniquement (priceEur DB)
        const qty = Math.min(Math.max(1, item.qty), product.stock);
        const unitAmount = Math.round(product.priceEur * 100);
        totalEur += (unitAmount * qty) / 100;
        lines.push({
          quantity: qty,
          price_data: {
            currency: "eur",
            unit_amount: unitAmount,
            product_data: { name: product.name },
          },
        });
      }

      if (!process.env.STRIPE_SECRET_KEY) {
        return Response.json(
          {
            configured: false,
            message:
              "Stripe non configuré — définissez STRIPE_SECRET_KEY puis redéployez.",
          },
          { status: 501 }
        );
      }

      const Stripe = (await import("stripe")).default;
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lines,
        metadata: { totalEur: totalEur.toFixed(2) },
        success_url: `${base}/?checkout=success`,
        cancel_url: `${base}/?checkout=cancel`,
      });
      return Response.json({ configured: true, url: session.url });
    }

    const issues =
      hasEmail || stripeParsed.success
        ? parsed.error.issues
        : stripeParsed.error.issues;
    return Response.json(
      { success: false, error: issues[0]?.message ?? "Données invalides" },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/checkout error:", error);
    return Response.json(
      { success: false, error: "Erreur lors de la validation de la commande" },
      { status: 500 }
    );
  }
}
