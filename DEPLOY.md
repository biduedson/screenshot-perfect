# Deploy na Hostinger (VPS + Docker + GitHub Actions)

Fluxo: `push` no `main` → testes e build → imagem no GitHub Container Registry → SSH na VPS → `docker compose up`.
O banco, o login e as regras de acesso continuam no Lovable Cloud; a VPS roda só o app.

## 1. Preparar a VPS (uma vez)
Use uma **VPS** (hospedagem compartilhada não roda servidor Node).

```sh
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # saia e entre de novo
sudo mkdir -p /opt/instrumetria && sudo chown $USER /opt/instrumetria
nano /opt/instrumetria/.env      # baseado em deploy/.env.example; defina APP_DOMAIN
```

No DNS do domínio (painel da Hostinger), crie um registro **A** do `APP_DOMAIN` apontando para o IP da VPS.
O Caddy emite o certificado HTTPS sozinho. As portas 80 e 443 precisam estar abertas.

## 2. Secrets do GitHub
Repositório → Settings → Secrets and variables → Actions:

| Secret | Valor |
| --- | --- |
| `VPS_HOST` | IP ou host da VPS |
| `VPS_USER` | usuário SSH com acesso ao Docker |
| `VPS_SSH_KEY` | chave privada SSH (a pública vai em `~/.ssh/authorized_keys` da VPS) |
| `VPS_PORT` | opcional, padrão 22 |
| `GHCR_TOKEN` | PAT com `read:packages`, para a VPS baixar a imagem |

Crie também o environment `production` (Settings → Environments) se quiser aprovação manual antes do deploy.

## 3. Rodar localmente com Docker
```sh
docker compose up --build
# http://localhost:3000
```

## Build sem Docker
```sh
NITRO_PRESET=node-server npx vite build
PORT=3000 node .output/server/index.mjs
```
O build padrão (`npm run build`) gera a versão para a hospedagem do Lovable; o `NITRO_PRESET=node-server` gera o servidor Node.

## Sincronização com o Lovable
- Push no `main` sincroniza com o Lovable **e** dispara o deploy. Trabalhe em branches e faça merge no `main`.
- Mudanças no banco (tabelas, regras) devem ser pedidas no chat do Lovable; o push não aplica migrações.
- Não reescreva o histórico do `main` (force push, rebase de commits já enviados).
