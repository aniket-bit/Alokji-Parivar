Frontend backup: recovered 30 Dec 2026 build (deployed 31 Dec 2026 IST)
Docker tag: astro-platform-frontend:backup-20261230

Restore the running site from the saved image:
  docker load -i frontend-docker-image.tar.gz
  docker tag astro-platform-frontend:backup-20261230 astro-platform-frontend:latest
  cd /opt/astro-platform && docker compose -f docker-compose.prod.yml up -d --no-deps --no-build frontend

Restore the source code (extract to a separate folder first):
  mkdir -p /tmp/fe-restore && tar xzf frontend-source.tar.gz -C /tmp/fe-restore
