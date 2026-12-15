import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

const pack = JSON.parse(readFileSync(new URL("./pack.json", import.meta.url), "utf8"));
const origin = "https://delightproductions.org";
const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

function catalog() {
  const server = new McpServer({ name: "delight", version: "1.0.0" });
  const { mods, ...requirements } = pack;
  const tools = [
    ["delight_pack_requirements", "Get Minecraft, Java and Fabric versions and default distances for Delightfully Optimized.", requirements],
    ["delight_pack_mods", "List every mod and version in the published Delightfully Optimized pack. This is not a user's local library.", { pack: pack.name, version: pack.version, mods }],
  ];
  for (const [name, description, result] of tools) {
    server.registerTool(name, { description, annotations, inputSchema: {} }, async () => ({
      content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result,
    }));
  }
  return server;
}

export function createEndpoint() {
  // Stateless service. No account cookies, database, client addresses or request history.
  let active = 0;
  let remaining = 300;
  let reset = Date.now() + 60000;
  const http = createServer({ maxHeaderSize: 16384, requestTimeout: 10000, headersTimeout: 5000 }, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const stop = code => { res.writeHead(code); res.end(); };
    if (req.url !== "/mcp") return stop(404);
    if (req.headers.origin !== undefined && req.headers.origin !== origin) return stop(403);
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return stop(405);
    }
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") return stop(415);
    if (req.headers["content-encoding"]) return stop(415);
    if (Number(req.headers["content-length"]) > 32768) return stop(413);
    if (Date.now() >= reset) { reset = Date.now() + 60000; remaining = 300; }
    if (active >= 16 || remaining <= 0) {
      res.setHeader("Retry-After", "60");
      return stop(429);
    }
    remaining--;
    active++;
    let server;
    try {
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 32768) return stop(413);
        chunks.push(chunk);
      }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
      catch { return stop(400); }
      if (!body || typeof body !== "object" || Array.isArray(body)) return stop(400);
      if (body.method === "tools/call" && Object.keys(body.params?.arguments ?? {}).length) {
        return stop(400);
      }
      server = catalog();
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch {
      if (!res.headersSent) stop(500);
      else res.end();
    } finally {
      active--;
      await server?.close().catch(() => {});
    }
  });
  http.maxConnections = 48;
  http.setTimeout(12000, socket => socket.destroy());
  return http;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  createEndpoint().listen(8080, "0.0.0.0");
}
