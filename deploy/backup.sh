#!/bin/sh
# Backup do banco e dos arquivos enviados. Guarda 7 dias.
# Cron (todo dia às 3h): 0 3 * * * sh /caminho/adbt/deploy/backup.sh
set -eu
cd "$(dirname "$0")"
umask 077
mkdir -p backups
data=$(date +%Y-%m-%d_%H%M)
dc="docker compose -f docker-compose.prod.yml"

$dc exec -T postgres pg_dump -U adbt -d adbt --clean --if-exists > "backups/banco_$data.sql"
gzip -f "backups/banco_$data.sql"
$dc exec -T cms tar czf - -C /app/public uploads > "backups/uploads_$data.tar.gz"

find backups -type f -name '*.gz' -mtime +7 -delete
