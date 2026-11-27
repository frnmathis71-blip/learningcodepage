#!/usr/bin/env bash
# Retour à la version précédente :   ./deploy/rollback.sh
# (ou vers une version précise :     ./deploy/rollback.sh 20261127-153000)
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck source=/dev/null
source deploy/deploy.env
: "${DEPLOY_SSH:?}" "${DEPLOY_PATH:?}"

TARGET="${1:-}"
# ssh colle tous ses arguments en une seule ligne de commande : on met donc
# nous-mêmes des guillemets, sinon un argument vide disparaîtrait.
ssh "$DEPLOY_SSH" "bash -s -- '$DEPLOY_PATH' '$TARGET'" <<'REMOTE'
set -euo pipefail
cd "$1"
current="$(basename "$(readlink current)")"
target="${2:-}"
if [[ -z "$target" ]]; then
  # La version juste avant l'actuelle, dans l'ordre chronologique.
  target="$(ls -1 releases | grep -E '^[0-9]{8}-[0-9]{6}$' | sort | grep -B1 -x "$current" | head -n 1)"
  if [[ "$target" == "$current" ]]; then echo "❌ Aucune version plus ancienne que $current" >&2; exit 1; fi
fi
[[ -d "releases/$target" ]] || { echo "❌ Version inconnue : $target" >&2; ls -1 releases >&2; exit 1; }
ln -sfn "releases/$target" current.tmp && mv -Tf current.tmp current
echo "✅ current : $current → $target"
REMOTE
