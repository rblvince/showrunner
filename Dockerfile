# The board as static files behind nginx, which also proxies /api to Backlot and /moviola to Moviola.
FROM node:26-slim AS build
RUN npm install -g pnpm@12.5.1
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM nginx:1.29-alpine
ENV BACKLOT_URL=http://backlot:8100 MOVIOLA_URL=http://host.docker.internal:8000
COPY deploy/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
