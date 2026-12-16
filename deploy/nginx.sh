#!/bin/sh
# Liga o domínio ao site no Nginx do servidor e emite o certificado HTTPS.
# Executado pelo publicar.sh. Só mexe nos arquivos "adbt" e "adbt-http" do Nginx.
set -eu
# O Nginx precisa ler estes arquivos (o publicar.sh usa permissão mais fechada).
umask 022
cd "$(dirname "$0")"

valor() { sed -n "s/^$1=//p" .env | tail -n 1; }
dominio=$(valor DOMINIO)
porta_web=$(valor PORTA_WEB)
porta_cms=$(valor PORTA_CMS)
webroot=/var/www/letsencrypt
erro() { echo "::error::$1" >&2; exit 1; }

# O domínio entra na configuração do Nginx: aceita só letras, números, ponto e hífen.
echo "$dominio" | grep -Eq '^[a-z0-9-]+(\.[a-z0-9-]+)+$' || erro "Domínio inválido: '$dominio'."

SUDO=""
[ "$(id -u)" -eq 0 ] || SUDO="sudo -n"
for programa in nginx certbot curl; do
  $SUDO sh -c "command -v $programa" >/dev/null || erro "$programa não está instalado na VPS."
done

# Instala a configuração recebida na entrada padrão. Se o Nginx a recusar, volta ao que
# era antes, para não derrubar os outros sites do servidor.
instalar() {
  arquivo=/etc/nginx/sites-available/$1
  ativo=/etc/nginx/sites-enabled/$1
  $SUDO rm -f "$arquivo.anterior"
  if $SUDO test -f "$arquivo"; then $SUDO cp "$arquivo" "$arquivo.anterior"; fi
  $SUDO tee "$arquivo" >/dev/null
  $SUDO ln -sf "$arquivo" "$ativo"
  if ! $SUDO nginx -t; then
    if $SUDO test -f "$arquivo.anterior"; then
      $SUDO mv "$arquivo.anterior" "$arquivo"
    else
      $SUDO rm -f "$ativo"
    fi
    erro "O Nginx recusou a configuração de $1; nada mudou nos sites no ar."
  fi
  $SUDO systemctl reload nginx
}

$SUDO mkdir -p "$webroot/.well-known/acme-challenge"
instalar adbt-http <<CONF
server {
    listen 80;
    listen [::]:80;
    server_name $dominio www.$dominio cms.$dominio;

    location /.well-known/acme-challenge/ {
        root $webroot;
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}
CONF

if ! $SUDO test -f "/etc/letsencrypt/live/$dominio/fullchain.pem"; then
  # Confirma que os três nomes chegam aqui antes de pedir o certificado:
  # tentativas que falham contam no limite do Let's Encrypt.
  teste="teste-$(date +%s)"
  echo "$teste" | $SUDO tee "$webroot/.well-known/acme-challenge/$teste" >/dev/null
  faltando=""
  for nome in "$dominio" "www.$dominio" "cms.$dominio"; do
    # Tenta mais de uma vez: logo após o reload, o Nginx ainda pode usar a configuração antiga.
    chegou=""
    for tentativa in 1 2 3 4 5; do
      resposta=$(curl -4 -fsS --max-time 10 "http://$nome/.well-known/acme-challenge/$teste" 2>/dev/null || true)
      if [ "$resposta" = "$teste" ]; then chegou=sim; break; fi
      sleep 2
    done
    [ -n "$chegou" ] || faltando="$faltando $nome"
  done
  $SUDO rm -f "$webroot/.well-known/acme-challenge/$teste"
  [ -z "$faltando" ] || erro "Ainda não chegam nesta VPS:$faltando. Confira o DNS e a porta 80 e rode o workflow de novo."

  $SUDO certbot certonly --webroot -w "$webroot" --cert-name "$dominio" \
    -d "$dominio" -d "www.$dominio" -d "cms.$dominio" \
    --non-interactive --agree-tos --register-unsafely-without-email \
    --deploy-hook "systemctl reload nginx"
fi

sed -e "s/__DOMINIO__/$dominio/g" -e "s/__PORTA_WEB__/$porta_web/g" -e "s/__PORTA_CMS__/$porta_cms/g" \
  nginx.conf | instalar adbt
