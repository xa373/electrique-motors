#!/bin/bash
# Assemble le stage de déploiement .zcode-site/stage depuis le build
# standalone Next.js. Corrige la chaîne Prisma pour le cloud :
#   - runtime library.js embarqué dans .prisma/client (conservé par le
#     serveur de packaging), requêtes du client généré patchées en relatif ;
#   - shims @prisma/client et module externe hashé Turbopack recréés en
#     dossiers réels (2 fichiers, sans scripts) au lieu de symlinks.
set -e
cd "$(dirname "$0")/.."

rm -rf .zcode-site/stage
mkdir -p .zcode-site/stage
cp -r .next/standalone/. .zcode-site/stage/
rm -rf .zcode-site/stage/.next/cache .zcode-site/stage/.env

# — Chaîne Prisma autonome —
mkdir -p .zcode-site/stage/node_modules/.prisma/client/runtime
cp node_modules/@prisma/client/runtime/library.js \
   .zcode-site/stage/node_modules/.prisma/client/runtime/library.js
sed -i "s|@prisma/client/runtime/library.js|./runtime/library.js|g" \
   .zcode-site/stage/node_modules/.prisma/client/index.js

# Shim du paquet @prisma/client (forme minimale sans scripts)
rm -rf .zcode-site/stage/node_modules/@prisma
mkdir -p .zcode-site/stage/node_modules/@prisma/client
printf '{\n  "name": "@prisma/client",\n  "version": "6.19.2",\n  "main": "default.js"\n}\n' \
  > .zcode-site/stage/node_modules/@prisma/client/package.json
printf 'module.exports = {\n  ...require(".prisma/client/default"),\n}\n' \
  > .zcode-site/stage/node_modules/@prisma/client/default.js

# Module externe hashé Turbopack : dossier réel au lieu du symlink
H=.zcode-site/stage/.next/node_modules/@prisma/client-2c3a283f134fdcb6
rm -rf "$H"
mkdir -p "$H"
printf '{\n  "name": "@prisma/client-2c3a283f134fdcb6",\n  "version": "6.19.2",\n  "main": "default.js"\n}\n' > "$H/package.json"
printf 'module.exports = {\n  ...require(".prisma/client/default"),\n}\n' > "$H/default.js"

# Base de données produits
mkdir -p .zcode-site/stage/db
cp db/custom.db .zcode-site/stage/db/custom.db

# start.sh (LF)
cat > .zcode-site/stage/start.sh << 'EOF'
#!/bin/bash
set -e
cd "$(dirname "$0")"

export NODE_ENV=production
export PORT="${PORT:-3000}"
export HOSTNAME=0.0.0.0

# Base de données : copiée au démarrage dans $DATA_DIR (persistant par
# instance) pour que les commandes de la boutique soient inscriptibles.
DATA_DIR="${DATA_DIR:-$PWD/data}"
mkdir -p "$DATA_DIR/db"
DB_DEST="$DATA_DIR/db/custom.db"
if [ ! -f "$DB_DEST" ]; then
  cp db/custom.db "$DB_DEST"
fi
export DATABASE_URL="file:$DB_DEST"

exec node server.js
EOF
sed -i 's/\r$//' .zcode-site/stage/start.sh
chmod +x .zcode-site/stage/start.sh

echo "Stage prêt : $(find .zcode-site/stage -type f | wc -l) fichiers, $(du -sh .zcode-site/stage | cut -f1)"
