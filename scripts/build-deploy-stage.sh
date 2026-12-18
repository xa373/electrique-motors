#!/bin/bash
# Construit le dossier de déploiement .zcode-site/stage depuis le build
# standalone Next.js, puis applique le correctif Prisma :
#
# PROBLÈME : le traçage Next crée .next/node_modules/@prisma/client-<hash>
# comme SYMLINK vers node_modules/@prisma/client. Le packager déréférence
# ce symlink → les mêmes fichiers sont empaquetés deux fois → le runtime
# cloud dédoublonne par contenu et NE CONSERVE que la première occurrence
# (chemin .next/…) → node_modules/@prisma/client disparaît de /app →
# le require du client généré (« @prisma/client/runtime/library.js »)
# échoue → 500 sur toutes les routes /api/*.
#
# CORRECTIF : réécrire le require du client généré en chemin RELATIF qui
# pointe vers la copie tracée — les seuls fichiers garantis présents dans
# /app après dédoublonnage.
#
# Usage : bash scripts/build-deploy-stage.sh   (après `bun run build`)
set -euo pipefail
cd "$(dirname "$0")/.."

STAGE=".zcode-site/stage"

echo "— Reconstruction du stage —"
rm -rf "$STAGE"
mkdir -p "$STAGE/db"
cp -r .next/standalone/. "$STAGE/"
cp db/custom.db "$STAGE/db/custom.db"
rm -f "$STAGE/.env"

cat > "$STAGE/start.sh" << 'EOF'
#!/bin/bash
set -e
cd "$(dirname "$0")"

export NODE_ENV=production
export PORT="${PORT:-3000}"
export HOSTNAME=0.0.0.0

# Base de données : recopiée à chaque démarrage dans $DATA_DIR — la
# version livrée contient toujours les données produits à jour (audit
# réalité produits). Les commandes du précédent déploiement ne sont
# pas conservées (boutique de démonstration).
DATA_DIR="${DATA_DIR:-$PWD/data}"
mkdir -p "$DATA_DIR/db"
cp -f db/custom.db "$DATA_DIR/db/custom.db"
export DATABASE_URL="file:$DATA_DIR/db/custom.db"

exec node server.js
EOF
chmod +x "$STAGE/start.sh"

echo "— Correctif Prisma (require relatif vers la copie tracée) —"
TRACED_NAME=$(ls .next/node_modules/@prisma/ 2>/dev/null | grep '^client-' | head -1 || true)
if [ -n "$TRACED_NAME" ]; then
  # Le symlink tracé → node_modules/@prisma/client : il est empaqueté
  # déréférencé et survit au dédoublonnage sous .next/node_modules/… .
  REL="../../../.next/node_modules/@prisma/$TRACED_NAME/runtime/"
  for f in "$STAGE"/node_modules/.prisma/client/*.js; do
    sed -i "s|require('@prisma/client/runtime/|require('$REL|g" "$f"
    sed -i "s|require(\"@prisma/client/runtime/|require(\"$REL|g" "$f"
  done
  echo "Require réécrit vers : $REL"
else
  echo "Aucune copie tracée — correctif ignoré."
fi

echo "— Vérifications —"
test -f "$STAGE/node_modules/@prisma/client/runtime/library.js" && echo "runtime node_modules : OK"
test -f "$STAGE/.next/node_modules/@prisma/$TRACED_NAME/runtime/library.js" && echo "runtime tracé : OK"
grep -q "prisma/client-.*runtime" "$STAGE/node_modules/.prisma/client/index.js" && echo "require réécrit : OK"
du -sh "$STAGE"
