import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { fromNodeHeaders } from "better-auth/node";
import { CLIENT_IP_HEADER, clientIp } from "../client-ip.mjs";
import { multiSession } from "better-auth/plugins/multi-session";

const DEFAULT_SITE_URL = "http://127.0.0.1:4176";

const cleanOrigin = (value) => {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('BLOOM_SITE_URL must use HTTP or HTTPS');
  return url.origin;
};

const providerConfiguration = (env) => {
  const providers = {};
  if (env.BLOOM_GOOGLE_CLIENT_ID && env.BLOOM_GOOGLE_CLIENT_SECRET) {
    providers.google = {
      clientId: env.BLOOM_GOOGLE_CLIENT_ID,
      clientSecret: env.BLOOM_GOOGLE_CLIENT_SECRET,
      prompt: "select_account",
    };
  }
  if (env.BLOOM_GITHUB_CLIENT_ID && env.BLOOM_GITHUB_CLIENT_SECRET) {
    providers.github = {
      clientId: env.BLOOM_GITHUB_CLIENT_ID,
      clientSecret: env.BLOOM_GITHUB_CLIENT_SECRET,
      prompt: "select_account",
    };
  }
  if (env.DELIGHT_MICROSOFT_CLIENT_ID && env.DELIGHT_MICROSOFT_CLIENT_SECRET) {
    providers.microsoft = {
      clientId: env.DELIGHT_MICROSOFT_CLIENT_ID,
      clientSecret: env.DELIGHT_MICROSOFT_CLIENT_SECRET,
      tenantId: "consumers",
      prompt: "select_account",
    };
  }
  return providers;
};

export async function createBloomAuth({ env = process.env } = {}) {
  let deletionHooks = null;
  const siteOrigin = cleanOrigin(env.BLOOM_SITE_URL || DEFAULT_SITE_URL);
  const production = siteOrigin.startsWith("https://");
  const secret = env.BLOOM_AUTH_SECRET || (production ? "" : "bloom-local-development-secret-change-before-production");
  if (secret.length < 32) throw new Error("BLOOM_AUTH_SECRET must contain at least 32 characters");

  const dataDirectory = path.resolve(env.BLOOM_AUTH_DATA_DIR || path.join(process.cwd(), ".bloom-auth"));
  fs.mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(path.join(dataDirectory, "accounts.sqlite"));
  database.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;");
  const socialProviders = providerConfiguration(env);

  const auth = betterAuth({
    appName: "Bloom Client",
    baseURL: siteOrigin,
    basePath: "/api/auth",
    secret,
    database,
    trustedOrigins: [siteOrigin],
    emailAndPassword: { enabled: false },
    socialProviders,
    plugins: [multiSession({ maximumSessions: 5 })],
    account: {
      encryptOAuthTokens: true,
      updateAccountOnSignIn: true,
      storeStateStrategy: "database",
      accountLinking: {
        enabled: true,
        // Microsoft personal accounts can omit email_verified. Explicit linking proves control of both sessions.
        trustedProviders: ["microsoft"],
        disableImplicitLinking: true,
        allowDifferentEmails: true,
        allowUnlinkingAll: false,
      },
    },
    user: {
      deleteUser: { enabled: true,
        beforeDelete: async (user,request) => {
          if (!deletionHooks || database.prepare(`SELECT 1 FROM sqlite_master WHERE type='table'
              AND name IN ('support_tickets','partner_applications','content_entries','replay_video')`).get()) {
            throw new Error('account_cleanup_unavailable');
          }
          await deletionHooks.prepare(user.id);
          if (['https://delightproductions.org','https://bloomclient.org'].includes(siteOrigin)) await deletionHooks.unlinkEditors(user.id,request);
          database.prepare(`DELETE FROM verification WHERE value=? OR
            CASE WHEN json_valid(value) THEN json_extract(value,'$.link.userId')=? ELSE 0 END`).run(user.id,user.id);
        },
        afterDelete: async user => {
          database.exec('PRAGMA main.wal_checkpoint(TRUNCATE)');
          await deletionHooks.finish(user.id);
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      freshAge: 60 * 10,
    },
    rateLimit: {
      enabled: production,
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/social": { window: 60, max: 10 },
        "/link-social": { window: 60, max: 6 },
      },
    },
    advanced: {
      cookiePrefix: "bloom",
      useSecureCookies: production,
      ipAddress: production ? { ipAddressHeaders: [CLIENT_IP_HEADER] } : { disableIpTracking: true },
      defaultCookieAttributes: {
        httpOnly: true,
        secure: production,
        sameSite: "lax",
        path: "/",
      },
      database: { joins: true, validateSchema: false },
    },
  });

  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();

  return {
    auth,
    database,
    siteOrigin,
    configuredProviders: Object.keys(socialProviders),
    setStatisticsDeletionHooks(hooks) { deletionHooks=hooks; },
    deletionPending: id => deletionHooks?.pending?.(id) === true,
  };
}

const sendJson = (response, status, body) => {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
  });
  response.end(payload);
};

const nodeRequestToFetch = (request, origin) => {
  const method = request.method || "GET";
  const headers = fromNodeHeaders(request.headers);
  headers.set(CLIENT_IP_HEADER, clientIp(request));
  return new Request(new URL(request.url || "/", origin), {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : request,
    duplex: method === "GET" || method === "HEAD" ? undefined : "half",
  });
};

const writeFetchResponse = async (response, result) => {
  response.statusCode = result.status;
  for (const [name, value] of result.headers) {
    if (name.toLowerCase() !== "set-cookie") response.setHeader(name, value);
  }
  response.setHeader("cache-control", "no-store");
  response.setHeader("x-content-type-options", "nosniff");
  response.setHeader("referrer-policy", "no-referrer");
  const cookies = result.headers.getSetCookie?.() || [];
  if (cookies.length) response.setHeader("set-cookie", cookies);
  response.end(Buffer.from(await result.arrayBuffer()));
};

export function createAccountApi({ auth, configuredProviders, siteOrigin, deletionPending }) {
  const sessionFor = (request) => auth.api.getSession({ headers: fromNodeHeaders(request.headers) });

  return {
    async handle(request, response, pathname) {
      if (pathname.startsWith("/api/auth/")) {
        await writeFetchResponse(response, await auth.handler(nodeRequestToFetch(request, siteOrigin)));
        return true;
      }

      if (pathname === "/v1/account/config" && request.method === "GET") {
        sendJson(response, 200, { providers: configuredProviders });
        return true;
      }

      if (pathname === "/v1/account/me" && request.method === "GET") {
        const session = await sessionFor(request);
        if (!session) {
          sendJson(response, 401, { error: "not_authenticated" });
          return true;
        }
        const accounts = await auth.api.listUserAccounts({ headers: fromNodeHeaders(request.headers) });
        sendJson(response, 200, {
          deletionPending: deletionPending?.(session.user.id) === true,
          user: {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            image: session.user.image || null,
            createdAt: session.user.createdAt,
          },
          accounts: accounts.map(({ id, providerId, accountId, createdAt, updatedAt }) => ({
            id,
            providerId,
            accountId,
            createdAt,
            updatedAt,
          })),
        });
        return true;
      }

      return false;
    },
  };
}

export function authFromEnvironment(env = process.env) {
  return createBloomAuth({ env });
}
