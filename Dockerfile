FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src
RUN npm test -- --run --maxWorkers=1 --testTimeout=20000 && npm run build
ARG APP_VERSION=stage
ARG GIT_SHA=unknown
RUN node -e 'const fs = require("node:fs"); fs.writeFileSync("dist/version.json", JSON.stringify({version: process.env.APP_VERSION, revision: process.env.GIT_SHA}) + "\n")'

FROM nginxinc/nginx-unprivileged:1.28-alpine
ARG APP_VERSION=stage
ARG GIT_SHA=unknown
LABEL org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.source="https://forgejo.dgst.me/choihunchul/conweb"
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
