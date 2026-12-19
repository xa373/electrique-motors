# Runbook déploiement — électrique motors (VOLTRIDER) sur Hostinger

Guide destiné à l'agent de déploiement Hostinger (hPanel). Toutes les
commandes ci-dessous sont vérifiées contre ce dépôt (`package.json`,
`src/app/api/*`, `src/lib/seed.ts`, `prisma/schema.prisma`, `.gitignore`).

## A. Créer l'application (hPanel → Web App Node.js)

1. hPanel → **Site Web** → **Web App Node.js** → **Connect with GitHub**.
2. Autoriser l'accès, sélectionner le **repo** (`electrique-motors`) et la
   **branche `main`**.
3. Framework / runtime : **Next.js** ; version **Node.js 20 ou 22** (Next 16).
4. Installer les dépendances puis build : `npm install` puis `npm run build`
   (script `build` = `next build --webpack` — Turbopack impossible sur le
   bac à sable Hostinger : workers PostCSS bloqués — puis copie du dossier
   `standalone`, `public` et `.next/static` — voir `package.json`).
5. Démarrage : `npm start` (lance `node .next/standalone/server.js`,
   écoute sur le port 3000 de l'app).
6. À chaque `git push` sur `main` : **build + restart automatiques** — aucune
   action manuelle nécessaire.

## B. Variables d'environnement (copier depuis `.env.example`)

| Variable | Valeur | Note |
|---|---|---|
| `DATABASE_URL` | `file:/home/<utilisateur>/domains/<domaine>/data/volt.db` | **Recommandé : chemin ABSOLU hors du dossier de build** (survit aux redéploiements — sinon commandes perdues). Remplacer `<utilisateur>`/`<domaine>` par le chemin réel de l'app (l'agent Hostinger le connaît ; créer le dossier `data/` si besoin). |
| `NEXT_PUBLIC_SITE_URL` | `https://xn--lectriquemotors-9mb.com` | Forme **punycode** du domaine principal `électriquemotors.com` — l'API Stripe exige des URLs ASCII pour `success_url` / `cancel_url` (le navigateur affiche le domaine accentué normal). |
| `STRIPE_SECRET_KEY` | *(vide au départ)* | Voir section C. |
| `NODE_ENV` | `production` | |

**Architecture domaines** : la boutique principale est servie sur
`électriquemotors.com` ; le sous-domaine `shop.électriquemotors.com`
redirige en **301** vers le principal. La base SQLite est unique et
doit vivre **hors des dossiers de build** (partagée par les apps) :
`file:/home/<utilisateur>/domains/<domaine-principal>/data/volt.db`.

⚠️ `DATABASE_URL` alimente directement le datasource Prisma
(`prisma/schema.prisma` → `url = env("DATABASE_URL")`).
**Redéployer après chaque modification de variables** — les variables
`NEXT_PUBLIC_*` sont inlinées au build.

## C. Paiement Stripe (dual-mode)

- **Sans clé** (mode dégradé) : `POST /api/checkout` avec un panier
  `{ items: [{ slug, qty }] }` renvoie **501 `{configured:false, message:…}`**
  (vérifié dans `src/app/api/checkout/route.ts`). Le bouton **« Payer par
  carte (Stripe) »** du panier affiche alors un message d'information et les
  **commandes via le bouton « Commander »** (email + nom + adresse → table
  `Order` via Prisma) **continuent de fonctionner normalement**.
- **Activation** : coller la clé dans `STRIPE_SECRET_KEY` (`sk_test_…` /
  `sk_live_…`) → **Redeployer**. Le même bouton redirige alors vers
  **Stripe Checkout** (session mode `payment`, montants calculés côté
  serveur depuis la base, jamais depuis le client).
- La clé reste côté serveur uniquement ; rien de sensible dans le bundle
  client.

## D. Base de données & auto-seed

- Au **premier démarrage**, si la table `Product` est **vide**,
  `GET /api/products` déclenche l'**auto-seed des 20 produits**
  (`src/lib/seed.ts` → `seedProducts()`, upsert par slug — vérifié dans
  `src/app/api/products/route.ts`). Aucune commande manuelle requise.
- **Diagnostic** : `GET /api/health` renvoie `ok`, le nombre de produits,
  l'état de `DATABASE_URL` (`set`/`MISSING`) et un diagnostic Prisma —
  utiliser cette route pour valider le déploiement.
- Pour reconstruire le schéma si besoin : `npm run db:push`
  (Prisma `db push`).

## E. Hygiène Git

- **Ne jamais committer de `.env` réel** — `.gitignore` ignore `.env*`
  (seule exception : `.env.example`) ainsi que `db/*.db`, `upload/`,
  `download/`. La DB est **auto-seedée au premier démarrage** (section D),
  elle n'a pas besoin d'être dans le dépôt.
- En cas d'urgence, roll back = `git revert` + push (le rebuild est
  automatique).
