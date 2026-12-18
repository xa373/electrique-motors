/* Diagnostic de production — teste le chemin d'exécution réel de Prisma. */
import { existsSync, readdirSync, statSync } from "fs";
import { join } from "path";

export async function GET() {
  const info = {
    url: process.env.DATABASE_URL ? "set" : "MISSING",
    node: process.version,
    cwd: process.cwd(),
  };

  /* Diagnostic fichiers : les deux emplacements du runtime Prisma. */
  const fs = require("fs") as typeof import("fs");
  const base = process.cwd();
  const probe = (rel: string) => {
    const p = join(base, rel);
    try {
      const st = statSync(p);
      return `${st.size}B`;
    } catch {
      return "MISSING";
    }
  };
  const listing = (rel: string) => {
    try {
      return readdirSync(join(base, rel)).length;
    } catch {
      return -1;
    }
  };
  const diag = {
    libMain: probe("node_modules/@prisma/client/runtime/library.js"),
    libTraced: probe(".next/node_modules/@prisma/client-2c3a283f134fdcb6/runtime/library.js"),
    runtimeMainCount: listing("node_modules/@prisma/client/runtime"),
    runtimeTracedCount: listing(".next/node_modules/@prisma/client-2c3a283f134fdcb6/runtime"),
    prismaDirCount: listing("node_modules/.prisma/client"),
  };

  try {
    /* Import direct du module externe — reproduit le require du client. */
    await import("@prisma/client/runtime/library.js");
    const { db } = await import("@/lib/db");
    const count = await db.product.count();
    return Response.json({ ok: true, count, diag, ...info });
  } catch (e) {
    return Response.json(
      { ok: false, error: String(e).slice(0, 700), diag, ...info },
      { status: 500 }
    );
  }
}
