#!/usr/bin/env bash
# ════════════════════════════════════════════════════════════════════════════
#  Déploiement en une commande :   ./deploy/deploy.sh
#
#  1. tests + build du front (sur VOTRE ordinateur : le serveur n'a pas Node.js)
#  2. assemblage de la version dans deploy/.build/
#  3. envoi par SSH dans learningcode/releases/<date>/ (archive tar compressée)
#  4. bascule ATOMIQUE du lien « current » vers la nouvelle version
#  5. suppression des vieilles versions + vérification que le site répond
#
#  Fonctionne avec Git Bash (Windows), macOS et Linux : n'utilise que bash,
#  ssh, tar et curl, tous fournis avec Git pour Windows.
#  (Version MVP ; l'étape 7 ajoutera Composer et les migrations MySQL.)
# ════════════════════════════════════════════════════════════════════════════
set -euo pipefail                      # arrêt immédiat à la moindre erreur

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f deploy/deploy.env ]]; then
  echo "❌ deploy/deploy.env manquant : copiez deploy/deploy.env.example" >&2
  exit 1
fi
# shellcheck source=/dev/null
source deploy/deploy.env
: "${DEPLOY_SSH:?}" "${DEPLOY_PATH:?}" "${KEEP_RELEASES:=5}"

RELEASE="$(date +%Y%m%d-%H%M%S)"
BUILD="$ROOT/deploy/.build"

echo "▶ 1/5 Tests et build du front"
( cd front && npm run test && npm run build )

echo "▶ 2/5 Assemblage de la version $RELEASE"
rm -rf "$BUILD"
mkdir -p "$BUILD/public/api"
cp -R front/dist/. "$BUILD/public/"          # site statique (+ .htaccess)
cp api/public/index.php "$BUILD/public/api/" # API PHP
echo "$RELEASE" > "$BUILD/public/version.txt"

echo "▶ 3/5 Envoi vers $DEPLOY_SSH:$DEPLOY_PATH/releases/$RELEASE"
# tar -c (créer) | ssh | tar -x (extraire) : un seul flux compressé, rapide,
# et sans dépendre de rsync (absent de Git Bash sous Windows).
tar -C "$BUILD" -czf - . | ssh "$DEPLOY_SSH" \
  "set -e; mkdir -p '$DEPLOY_PATH/releases/$RELEASE' '$DEPLOY_PATH/shared' && tar -xzf - -C '$DEPLOY_PATH/releases/$RELEASE'"

echo "▶ 4/5 Bascule de « current » vers la nouvelle version"
# ln crée un lien temporaire, puis mv -T le renomme en « current » : le
# renommage est atomique, il n'y a jamais d'instant sans site.
ssh "$DEPLOY_SSH" "set -e; cd '$DEPLOY_PATH' && ln -sfn 'releases/$RELEASE' current.tmp && mv -Tf current.tmp current"

echo "▶ 5/5 Nettoyage (on garde $KEEP_RELEASES versions)"
# Seuls les dossiers au format AAAAMMJJ-HHMMSS sont concernés, et jamais
# celui vers lequel pointe « current ».
ssh "$DEPLOY_SSH" "cd '$DEPLOY_PATH' && cur=\$(basename \$(readlink current)) && ls -1 releases | grep -E '^[0-9]{8}-[0-9]{6}\$' | sort -r | tail -n +$((KEEP_RELEASES + 1)) | grep -vx \"\$cur\" | sed 's#^#releases/#' | xargs -r rm -rf"

if [[ -n "${SITE_URL:-}" ]]; then
  echo "▶ Vérification de $SITE_URL"
  if curl -fsS "$SITE_URL/version.txt" | grep -q "$RELEASE"; then
    curl -fsS "$SITE_URL/api/health" && echo
    echo "✅ Version $RELEASE en ligne."
  else
    echo "⚠️  Le site ne renvoie pas encore la version $RELEASE (cache ? dossier racine ?)." >&2
    echo "    En cas de problème : ./deploy/rollback.sh" >&2
    exit 1
  fi
fi
