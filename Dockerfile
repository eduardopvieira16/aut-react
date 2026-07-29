# syntax=docker/dockerfile:1.7

ARG NODE_IMAGE=node:24-alpine3.24
ARG NGINX_IMAGE=nginx:1.28.3-alpine3.23

FROM ${NODE_IMAGE} AS dependencies
WORKDIR /app

ENV NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_UPDATE_NOTIFIER=false

COPY package*.json ./

# O projeto recebido não contém package-lock.json. Quando ele existir, npm ci
# será usado automaticamente para garantir instalação determinística.
RUN if [ -f package-lock.json ]; then \
      npm ci --include=dev; \
    else \
      npm install --include=dev; \
    fi \
    && npm cache clean --force

FROM dependencies AS development
ENV NODE_ENV=development \
    HOST=0.0.0.0 \
    PORT=3000 \
    BROWSER=none \
    CHOKIDAR_USEPOLLING=true \
    WATCHPACK_POLLING=true

COPY . .

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=45s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:3000').then((response) => process.exit(response.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]

FROM dependencies AS quality
ENV CI=true
COPY . .
CMD ["sh", "-c", "npm run typecheck && npm run test:ci && npm run build"]

FROM dependencies AS build
ENV NODE_ENV=production \
    CI=true \
    GENERATE_SOURCEMAP=false \
    INLINE_RUNTIME_CHUNK=false \
    REACT_APP_AUTH_MODE=api \
    REACT_APP_API_BASE_URL=/api \
    REACT_APP_ENABLE_DEVTOOLS_DETERRENT=false

COPY . .

RUN npm run typecheck \
    && npm run test:ci \
    && npm run build

FROM ${NGINX_IMAGE} AS production

COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/default.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
COPY --from=build /app/build /usr/share/nginx/html

RUN chmod 0555 /docker-entrypoint.d/40-runtime-config.sh

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
