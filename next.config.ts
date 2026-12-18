import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* Le traçage de fichiers ampute le runtime de @prisma/client
     (library.js requis par le moteur « library ») : on force
     l'inclusion complète du paquet dans le build standalone, sinon
     /api/* échoue en production avec « Cannot find module
     @prisma/client/runtime/library.js ». */
  outputFileTracingIncludes: {
    "/api/**": ["./node_modules/@prisma/client/**"],
    "/**": ["./node_modules/@prisma/client/**"],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    /* Les visuels sont déjà servis en WebP pré-optimisés (taille et
       qualité calibrées) : on désactive la re-compression à la volée.
       Fini la file d'attente de l'optimiseur — les images se chargent
       instantanément (dev comme prod), plus de vignettes manquantes. */
    unoptimized: true,
    localPatterns: [
      {
        pathname: "/products/**",
      },
      {
        pathname: "/decor/**",
      },
    ],
  },
};

export default nextConfig;
