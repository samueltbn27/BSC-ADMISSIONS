/** Separate entrypoint: never changes the normal localhost server or its configuration. */
import fs from "node:fs";
import https from "node:https";
import crypto from "node:crypto";
import path from "node:path";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pg from "pg";
import type { IncomingHttpHeaders } from "node:http";
import { app } from "../app.js";
import { env } from "../config/env.js";
import { runtimePool, authPool } from "../db/pool.js";
import { loadKey } from "../security/encryption.js";
import { telemetry } from "./telemetry.js";
import { TelegramNotifier } from "./telegram.js";

export function privateMonitorGuard(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  const authority = "localhost:9445";
  if (
    !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
      req.socket.remoteAddress ?? "",
    ) ||
    req.headers.host !== authority ||
    (req.headers.origin && req.headers.origin !== `https://${authority}`) ||
    req.headers["sec-fetch-site"] === "cross-site"
  ) {
    res.sendStatus(403);
    return;
  }
  next();
}
export function publicIdpPath(url: string) {
  const raw = url.split("?")[0];
  // Do not normalize a hostile path into an allowed one. Admin/management/master are never proxied.
  if (/%|\\|;|\/\/|\.\./.test(raw)) return false;
  return (
    /^\/realms\/bsc-blue\/(?:\.well-known\/openid-configuration|protocol\/openid-connect(?:\/|$)|login-actions(?:\/|$))/.test(
      raw,
    ) || raw.startsWith("/resources/")
  );
}
async function main() {
  if (
    process.env.BLUE_TEAM_ENABLED !== "1" ||
    !env.TLS_CERT_FILE ||
    !env.TLS_KEY_FILE ||
    !env.DOCUMENT_KEY_FILE ||
    env.PGDATABASE !== "bsc_demo_v1"
  )
    throw new Error("Invalid Blue Team environment");
  const directory = process.env.BLUE_TEAM_DIR!;
  const ca = fs.readFileSync(path.join(directory, "ca.pem"));
  const tls = {
    cert: fs.readFileSync(env.TLS_CERT_FILE),
    key: fs.readFileSync(env.TLS_KEY_FILE),
    minVersion: "TLSv1.2" as const,
  };
  loadKey(env.DOCUMENT_KEY_FILE);
  const notifier = new TelegramNotifier(
    process.env.TELEGRAM_BOT_TOKEN,
    process.env.TELEGRAM_CHAT_ID,
  );
  telemetry.notify = (kind, id) => {
    void notifier.notify(kind, id);
  };
  const monitorPool = new pg.Pool({
    host: "127.0.0.1",
    port: env.PGPORT,
    database: env.PGDATABASE,
    user: "bsc_blue_monitor",
    password: process.env.BLUE_MONITOR_DB_PASSWORD,
    ssl: { ca, rejectUnauthorized: true },
    max: 1,
    connectionTimeoutMillis: 2000,
    statement_timeout: 2000,
  });
  // An idle connection loss during an exercise must not crash the monitoring process.
  for (const pool of [runtimePool, authPool, monitorPool]) {
    pool.on("error", () => telemetry.signal("service.down"));
  }
  const services: Record<string, { up: boolean; checkedAt: string }> = {};
  async function health() {
    const results = await Promise.allSettled([
      runtimePool.query("SELECT 1"),
      new Promise<void>((resolve, reject) => {
        const request = https.get(
          "https://localhost:9544/realms/bsc-blue/.well-known/openid-configuration",
          { ca, timeout: 2000 },
          (response) => {
            response.resume();
            response.statusCode === 200
              ? resolve()
              : reject(new Error("Unavailable"));
          },
        );
        request.on("error", reject);
        request.on("timeout", () => request.destroy(new Error("Timeout")));
      }),
    ]);
    for (const [i, name] of ["database", "keycloak"].entries()) {
      const up = results[i].status === "fulfilled";
      if (services[name]?.up !== up)
        telemetry.signal(up ? "service.up" : "service.down");
      services[name] = { up, checkedAt: new Date().toISOString() };
    }
  }
  const privateApp = express();
  privateApp.disable("x-powered-by");
  privateApp.use(privateMonitorGuard, helmet(), (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  privateApp.use(express.json({ limit: "1kb" }));
  const internalGuard: express.RequestHandler = (req, res, next) => {
    const expected = process.env.BLUE_INTERNAL_TOKEN ?? "";
    const actual = String(req.headers["x-blue-internal"] ?? "");
    if (
      expected.length < 32 ||
      actual.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
    ) {
      res.sendStatus(403);
      return;
    }
    next();
  };
  privateApp.post("/_blue/telegram-test", internalGuard, async (_req, res) => {
    res.json({ status: await notifier.notify("notification.test") });
  });
  privateApp.post("/_blue/idp-event", internalGuard, (req, res) => {
    if (req.body?.kind !== "authentication.failure") {
      res.sendStatus(400);
      return;
    }
    telemetry.signal("authentication.failure", "sso");
    res.sendStatus(204);
  });
  privateApp.get("/_blue/snapshot", async (_req, res) => {
    let audit: unknown[] = [],
      businessAudit: unknown[] = [],
      auditAvailable = true;
    try {
      // Dedicated column-restricted read-only login in the isolated cluster; no actor impersonation.
      audit = (
        await monitorPool.query(
          "SELECT occurred_at, actor_role, action, result, correlation_id FROM bsc.security_events ORDER BY occurred_at DESC LIMIT 30",
        )
      ).rows;
      businessAudit = (
        await monitorPool.query(
          "SELECT occurred_at, action, entity_type FROM bsc.audit_logs ORDER BY occurred_at DESC LIMIT 15",
        )
      ).rows;
    } catch {
      auditAvailable = false;
    }
    res.json({
      ...telemetry.snapshot(),
      services,
      audit,
      businessAudit,
      auditAvailable,
      telegram: notifier.snapshot(),
      memoryMb: Math.round(process.memoryUsage().rss / 1048576),
      appUrl: env.ALLOWED_ORIGIN,
      scope: "Sinyal keamanan, bukan insiden terkonfirmasi",
    });
  });
  const dist = path.resolve(env.FRONTEND_DIST!);
  privateApp.use("/assets", express.static(path.join(dist, "assets")));
  privateApp.get("/", (_req, res) => res.redirect("/blue-team"));
  privateApp.get("/blue-team", (_req, res) =>
    res.sendFile(path.join(dist, "index.html")),
  );
  privateApp.use((_req, res) => res.sendStatus(404));
  privateApp.use(
    (
      _err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      res.status(400).json({ error: "Permintaan monitoring tidak valid" });
    },
  );

  const idp = express();
  idp.disable("x-powered-by");
  idp.use(telemetry.middleware("sso"));
  idp.use(
    rateLimit({
      windowMs: 60000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  idp.use((req, res) => {
    if (
      req.headers.host !== `${env.HOST}:9444` ||
      !publicIdpPath(req.url) ||
      !["GET", "POST", "HEAD", "OPTIONS"].includes(req.method)
    ) {
      res.sendStatus(404);
      return;
    }
    const headers: IncomingHttpHeaders = { host: "localhost:9544" };
    for (const name of [
      "content-type",
      "content-length",
      "accept",
      "accept-language",
      "user-agent",
      "cookie",
      "origin",
      "referer",
      "cache-control",
      "if-none-match",
      "if-modified-since",
      "authorization",
    ]) {
      if (req.headers[name]) headers[name] = req.headers[name];
    }
    const upstream = https.request(
      {
        hostname: "localhost",
        port: 9544,
        path: req.url,
        method: req.method,
        headers,
        ca,
        timeout: 15000,
        maxHeaderSize: 16384,
      },
      (response) => {
        res.writeHead(response.statusCode ?? 502, {
          ...response.headers,
          "x-request-id": res.locals.requestId,
        });
        response.pipe(res);
      },
    );
    let bytes = 0;
    req.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > 128 * 1024) {
        upstream.destroy();
        if (!res.headersSent) res.sendStatus(413);
      }
    });
    upstream.on("error", () => {
      if (!res.headersSent) res.sendStatus(502);
      else res.destroy();
    });
    upstream.on("timeout", () => upstream.destroy());
    req.on("aborted", () => upstream.destroy());
    req.pipe(upstream);
  });
  // Only this extra process binds the chosen RFC1918 Wi-Fi address, never 0.0.0.0.
  const lanApp = express();
  lanApp.use((req, res, next) => {
    if (
      req.headers.host !== `${env.HOST}:9443` ||
      /^\/(?:_blue|blue-team|metrics|monitor)(?:\/|$)/.test(req.path)
    ) {
      res.sendStatus(404);
      return;
    }
    next();
  });
  lanApp.use(app);
  const servers = [
    https.createServer(tls, lanApp),
    https.createServer(tls, idp),
    https.createServer(tls, privateApp),
  ];
  for (const server of servers) {
    server.requestTimeout = 30000;
    server.headersTimeout = 10000;
    server.maxHeadersCount = 100;
  }
  await Promise.all(
    servers.map(
      (server, i) =>
        new Promise<void>((resolve, reject) => {
          server.once("error", reject);
          server.listen(
            [9443, 9444, 9445][i],
            i === 2 ? "127.0.0.1" : env.HOST,
            resolve,
          );
        }),
    ),
  );
  void health();
  const timer = setInterval(() => {
    void health();
  }, 10000);
  const shutdown = () => {
    clearInterval(timer);
    telemetry.notify = undefined;
    telemetry.signal("service.down");
    for (const server of servers) {
      server.close();
      server.closeAllConnections();
    }
    void Promise.all([
      runtimePool.end(),
      authPool.end(),
      monitorPool.end(),
      notifier.notify("service.down"),
    ]).finally(() => process.exit(0));
    setTimeout(() => process.exit(0), 4000).unref();
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
// Importable guards for focused tests; only this explicit entrypoint starts listeners.
if (process.env.BLUE_TEAM_RUN === "1")
  main().catch(() => {
    process.exit(1);
  });
