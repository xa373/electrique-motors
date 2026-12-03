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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0]?.message ?? "Données invalides" },
        { status: 400 }
      );
    }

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
  } catch (error) {
    console.error("POST /api/checkout error:", error);
    return Response.json(
      { success: false, error: "Erreur lors de la validation de la commande" },
      { status: 500 }
    );
  }
}
