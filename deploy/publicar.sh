#!/bin/sh
# Executado na VPS pelo GitHub Actions (.github/workflows/publicar.yml).
# Uso: publicar.sh VERSAO USUARIO_GITHUB DOMINIO, com o token do GitHub na entrada padrão.
# Só mexe nos containers e imagens deste projeto.
set -eu
cd "$(dirname "$0")"
umask 077
versao=$1 usuario=$2 dominio=$3
repo=ghcr.io/luisipv7/adbt
dc="docker compose -f docker-compose.prod.yml"

[ -n "$dominio" ] || { echo "Defina a variável DOMINIO no GitHub." >&2; exit 1; }
[ -e .env ] || sh gerar-env.sh "$dominio"

# Login em pasta temporária, para não alterar o acesso ao Docker usado por outros projetos.
login=$(mktemp -d)
trap 'rm -rf "$login"' EXIT
docker --config "$login" login ghcr.io -u "$usuario" --password-stdin
for app in cms web; do
  docker --config "$login" pull -q "$repo-$app:$versao"
done

# Guarda versão e domínio no .env, para comandos manuais usarem os mesmos.
grep -vE '^(VERSAO|DOMINIO)=' .env > .env.novo
printf 'DOMINIO=%s\nVERSAO=%s\n' "$dominio" "$versao" >> .env.novo
mv .env.novo .env

if ! $dc up -d --no-build --wait --wait-timeout 300; then
  $dc ps -a
  # Sem mostrar os logs aqui: no GitHub eles ficariam públicos.
  echo "Falhou. Na VPS: cd ~/adbt/deploy && $dc logs --tail 60 cms web" >&2
  exit 1
fi

# Apaga só as versões antigas deste projeto.
for app in cms web; do
  docker images "$repo-$app" --format '{{.Repository}}:{{.Tag}}' | grep -v ":$versao\$" |
    while read -r antiga; do docker rmi "$antiga" || true; done
done

sh nginx.sh
echo "Versão $versao no ar."
