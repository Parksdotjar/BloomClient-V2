# Delight public MCP service

This isolated service answers two zero-argument queries over Streamable HTTP at https://delightproductions.org/mcp. It returns the published pack requirements and mod names/versions only. It does not connect to the account API, accept credentials, inspect a launcher or grant edit access. The first snapshot uses the bundled Delightfully Optimized 2.0.0 catalog from v1.3.17 (c7bd5b7). It does not track updates automatically.

## Update and test

From this directory run npm ci --ignore-scripts, then node export-pack.mjs with a verified public catalog.json path. Review pack.json and adjust the pinned expectations in server.test.mjs for a changed release. Run npm test and npm audit --omit=dev. Only the generated public fields ship. Keep the service separate from the primary API Docker context and deployment.

The Docker build also runs the client/server test before deployment. The production container runs as node with a read-only filesystem, no mounts, no capabilities and an internal bridge. Host Caddy forwards exactly /mcp on delightproductions.org and removes cookies and authorization. Requests are capped at 32 KiB, 16 concurrent handlers and a shared 300 requests per minute. This shared limit can affect everyone under load. Review traffic before expanding distribution. No request bodies are logged by the app. Review SDK and image updates regularly.

## Operations

The initial VPS installation uses /opt/delight-mcp. run.sh is a first-install recipe for the reserved 172.18.0.0/28 network. Never run it over an existing container. The active reverse proxy imports route.caddy inside the website block. Validate the full Caddy configuration before a graceful reload. A browser GET returns 405 by design. Run server.test.mjs with PUBLIC_CHECK=1 to check initialization, discovery and both public reads with the SDK client.

For rollback remove only the route import, validate and reload Caddy, verify website and API health, then stop delight-public-mcp. Preserve unrelated Caddy changes. deployment-1.0.0 on the host holds the original configuration and validation record. For updates build a versioned image, verify a new instance on a free internal IP, switch the route after validation and retain the old image until verified.
