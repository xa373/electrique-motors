import { db } from "@/lib/db";
import { seedProducts } from "@/lib/seed";

export async function GET() {
  try {
    const count = await db.product.count();
    if (count === 0) {
      await seedProducts();
    }
    const products = await db.product.findMany({
      orderBy: [{ isHero: "desc" }, { createdAt: "asc" }],
    });
    return Response.json({ success: true, products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return Response.json(
      { success: false, products: [], error: "Impossible de charger les produits" },
      { status: 500 }
    );
  }
}
