FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS base
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev --no-fund --no-audit && npm cache clean --force
COPY launcher/releases.json ./launcher/
COPY launcher/*.mjs ./launcher/
COPY launcher/marks/ ./launcher/marks/
USER node
RUN node --test launcher/*.test.mjs && touch /tmp/verified

FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54
WORKDIR /app
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /tmp/verified ./verified
COPY launcher/releases.json launcher/management.mjs launcher/game.mjs launcher/server.mjs launcher/policy.mjs launcher/persistence.mjs launcher/oauth.mjs launcher/consent.mjs launcher/consent-ui.mjs launcher/connections.mjs launcher/devices.mjs launcher/reads.mjs launcher/accent.mjs launcher/instances.mjs launcher/assistance.mjs ./
COPY --from=base /app/launcher/marks/ ./marks/
USER node
CMD ["node","server.mjs"]
