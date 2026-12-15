FROM node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694

WORKDIR /app
COPY --chown=node:node package.json package-lock.json /app/
RUN npm ci --omit=dev
COPY --chown=node:node server.mjs client-ip.mjs minecraft-proof.mjs catalog.mjs provider-response.mjs /app/
COPY --chown=node:node auth /app/auth
COPY --chown=node:node cosmetics /app/cosmetics
COPY --chown=node:node sharing /app/sharing
COPY --chown=node:node ask-delight /app/ask-delight
COPY --chown=node:node social /app/social
COPY --chown=node:node reports/controller.mjs reports/store.mjs reports/validation.mjs reports/screenshot.mjs /app/reports/
# Existing social and account-deletion modules import these files at startup.
COPY --chown=node:node statistics/account-deletion.mjs statistics/controller.mjs statistics/report.mjs statistics/store.mjs /app/statistics/
COPY --chown=node:node emotes /app/emotes
USER node
EXPOSE 8110

HEALTHCHECK --interval=20s --timeout=4s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8110/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["node", "/app/server.mjs"]
