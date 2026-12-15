FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev --no-fund --no-audit && npm cache clean --force
COPY server.mjs pack.json server.test.mjs ./
USER node
RUN node --test server.test.mjs
CMD ["node", "server.mjs"]
