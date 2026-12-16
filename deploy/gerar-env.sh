#!/bin/sh
# Cria deploy/.env com segredos aleatórios. Uso: sh deploy/gerar-env.sh seudominio.com.br
set -eu
cd "$(dirname "$0")"
[ $# -eq 1 ] || { echo "Uso: sh gerar-env.sh DOMINIO" >&2; exit 1; }
[ ! -e .env ] || { echo "deploy/.env já existe; não vou sobrescrever." >&2; exit 1; }
umask 077
s() { openssl rand -hex 32; }
cat > .env <<FIM
DOMINIO=$1
POSTGRES_PASSWORD=$(s)
APP_KEYS=$(s),$(s),$(s),$(s)
API_TOKEN_SALT=$(s)
ADMIN_JWT_SECRET=$(s)
JWT_SECRET=$(s)
TRANSFER_TOKEN_SALT=$(s)
ENCRYPTION_KEY=$(s)
REVALIDATE_SECRET=$(s)
# Portas locais do site e do CMS, usadas pelo Nginx do servidor.
PORTA_WEB=3100
PORTA_CMS=3137
FIM
echo "deploy/.env criado. Guarde uma cópia em local seguro."
