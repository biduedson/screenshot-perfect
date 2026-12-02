# INSTRUMETRIA PRO 4.0 — imagem de produção (servidor Node)
FROM node:22-slim AS build
WORKDIR /app
RUN npm install -g bun@1
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
# Gera um servidor Node (.output) em vez do bundle Cloudflare usado pelo Lovable.
# As variáveis VITE_* vêm do .env do repositório e são embutidas no build do cliente.
ENV NITRO_PRESET=node-server
RUN npx vite build

FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", ".output/server/index.mjs"]
