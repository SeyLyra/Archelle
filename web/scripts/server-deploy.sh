#!/usr/bin/env bash
# Updates the live site on your server: newest code, rebuild, restart (the database is kept).
# Run by GitHub after every push to main (see .github/workflows/deploy.yml), or by hand on the server:
#   bash /opt/archelle/web/scripts/server-deploy.sh
set -euo pipefail

cd "${ARCHELLE_DIR:-/opt/archelle}"
echo "→ Getting the newest code"
git fetch --quiet origin main
git reset --hard --quiet origin/main

cd web
echo "→ Building, then restarting (the site is down for a few seconds while it restarts)"
docker compose --profile https up --build -d --remove-orphans

echo "→ Tidying old images"
docker image prune -f > /dev/null

echo "→ Waiting for the site to answer"
for _ in $(seq 1 30); do
  if docker compose exec -T web node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null; then
    echo "✓ Live: $(git rev-parse --short HEAD)"
    exit 0
  fi
  sleep 3
done
echo "✗ The site didn't answer after the update. Look at: docker compose --profile https logs --tail 100 web"
exit 1
