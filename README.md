# Site e CMS da Convenção Nacional das Igrejas Boa Terra e afiliadas (CNIEAD-BT)

| Pasta | O que é |
|---|---|
| `cms/` | Painel administrativo e API (Strapi 5) |
| `web/` | Site público (Next.js) |
| `deploy/` | Publicação em servidor próprio (Docker e Caddy) |

## Rodar no seu computador

Requisitos: Node 22 ou 24 e Docker Desktop aberto.

```bash
docker compose up -d            # banco de dados

cd cms
cp .env.example .env            # se ainda não existir; troque os valores "tobemodified"
npm install
npm run develop                 # http://localhost:1337/admin
```

Em outro terminal:

```bash
cd web
cp .env.example .env.local      # se ainda não existir
npm install
npm run dev                     # http://localhost:3000
```

No primeiro acesso ao painel você cria o usuário administrador.

`REVALIDATE_SECRET` precisa ser igual em `cms/.env` e `web/.env.local`.

### Demonstração para apresentar ao cliente

Com `SEED_DEMO=true` em `cms/.env`, o CMS cria uma única vez um site completo de demonstração (textos, fotos, eventos, galerias, downloads). Não faz nada se já houver publicações suas.

Área do Ministro de teste: `ministro@exemplo.com` / `Demo1234`.

Antes de colocar no ar de verdade: troque textos, fotos, endereço e PIX (todos fictícios), apague o ministro de teste e desligue **avisoDemonstracao** em *Configuração do site*. Os créditos das fotos estão em `cms/seed/imagens/CREDITOS.md`.

## Como usar o painel

No **Gerenciador de Conteúdo**:

| Para mudar | Onde editar |
|---|---|
| Nome, logo, endereço, telefone, redes sociais, "ao vivo" | Configuração do site |
| Texto de boas-vindas e destaques | Página inicial |
| Banners do topo | Banner |
| História, missão, declaração de fé | Sobre a igreja |
| Notícias e artigos do pastor | Publicação (campo `tipo`) |
| Horários dos cultos | Culto semanal |
| Eventos | Evento |
| Pastores, líderes, departamentos | Líder e Ministério |
| Vídeos, fotos, PDFs | Vídeo, Galeria de fotos, Download |
| Chave PIX e QR code | Dízimos e ofertas |
| Contatos e pedidos de oração | Mensagem recebida |

Publicações, eventos, vídeos, galerias e downloads só aparecem no site depois de **Publicar**. Os demais aparecem ao **Salvar**.

Para mostrar o mapa, preencha **endereço** e **linkMapa** (link do Google Maps). Para a faixa "Ao vivo", preencha **linkAoVivo** e ligue **aoVivoAgora**.

O idioma do painel é escolhido em *Perfil → Idioma → Português (Brasil)*.

### Quem acessa o quê

Crie os usuários em *Configurações → Usuários*:

- **Editor** (pastor, secretaria): cria e publica tudo, inclusive lê as mensagens recebidas.
- **Author** (equipe de mídia): cria rascunhos do próprio conteúdo. Atenção: nos tipos sem rascunho (banner, culto, líder etc.) o que salvar já vai ao ar.

Pedidos de oração são dados pessoais sensíveis: dê acesso só a quem precisa e apague o que não for mais necessário.

## Área do Ministro

Fica em `/area-ministro`. O ministro cria a conta, a secretaria aprova, e então ele acessa o cadastro, a credencial com QR code, as inscrições e as contribuições.

No painel:

| Tarefa | Como fazer |
|---|---|
| Aprovar ou suspender | **Ministro** → campo `situacao` |
| Preencher a credencial | **Ministro** → `cargo`, `registro`, `dataConsagracao`, `validadeCredencial` |
| Abrir inscrições | **Evento** → ligar `inscricaoMinistros` (evento publicado e com data futura) |
| Ver inscritos | **Inscrição de ministro** |
| Lançar contribuição ou baixa | **Contribuição de ministro** |
| Redefinir senha | **User** → abrir a conta pelo e-mail → campo `password` |

Ao aprovar, confirme com a pessoa que foi ela quem se cadastrou: o e-mail não é verificado.

Permissões: o **Super Admin** faz tudo. Para um **Editor** redefinir senhas, marque *User* em *Configurações → Funções → Editor*. Se o painel já existia antes da Área do Ministro, marque também *Ministro*, *Inscrição* e *Contribuição*.

A conferência pública da credencial (QR code) mostra nome, cargo, registro, validade e foto apenas enquanto o cadastro está aprovado e dentro da validade. As fotos ficam em endereços difíceis de adivinhar, mas sem senha.

## Publicar em um servidor (VPS)

1. No provedor do domínio, aponte `seudominio.com.br` e `cms.seudominio.com.br` para o IP do servidor.
2. No servidor, instale o Docker, libere as portas 80 e 443 e copie o projeto.
3. Gere os segredos e suba:

```bash
sh deploy/gerar-env.sh seudominio.com.br
cd deploy
docker compose -f docker-compose.prod.yml up -d --build
```

4. Acesse `https://cms.seudominio.com.br/admin` **imediatamente** e crie o administrador (o primeiro a acessar fica com a conta).

O HTTPS é emitido automaticamente. O webhook e as permissões de visitante são configurados sozinhos.

Para atualizar depois: copie o novo código e repita o comando `up -d --build`.

Os tipos de conteúdo só podem ser alterados no computador de desenvolvimento (em produção o construtor fica desativado).

### Backup

```bash
sh deploy/backup.sh        # gera arquivos em deploy/backups
```

Agende no cron (`0 3 * * * sh /caminho/adbt/deploy/backup.sh`) e copie os arquivos para fora do servidor de tempos em tempos.
