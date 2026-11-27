#!/usr/bin/env bash
# Construit le site dans www/ (versionné dans Git) pour un déploiement par
# « git pull » sur le serveur OVH, qui n'a pas Node.js pour compiler.
#   Utilisation :  ./deploy/build-www.sh   puis commit + push
set -euo pipefail
cd "$(dirname "$0")/.."
( cd front && npm run test && npm run build )
rm -rf www
mkdir -p www/api
cp -R front/dist/. www/                 # site statique + .htaccess
cp api/public/index.php www/api/        # API PHP
date -u +%Y%m%d-%H%M%S > www/version.txt
echo "✅ www/ prêt : committez-le puis faites « git pull » sur le serveur."
