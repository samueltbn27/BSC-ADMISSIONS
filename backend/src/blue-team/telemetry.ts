import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { RequestHandler } from "express";

export type Signal =
  | "authentication.failure"
  | "authorization.denied"
  | "rate_limited"
  | "server.error"
  | "service.up"
  | "service.down"
  | "notification.test";
export interface Event {
  time: string;
  source: "app" | "sso" | "system";
  kind: string;
  requestId: string;
  method?: string;
  route?: string;
  status?: number;
  latencyMs?: number;
}
export class Telemetry {
  readonly started = Date.now();
  private events: Event[] = [];
  private buckets = new Map<
    number,
    { time: number; requests: number; errors: number; latency: number }
  >();
  private totals = {
    requests: 0,
    authFailures: 0,
    denied: 0,
    errors: 0,
    rateLimited: 0,
    latency: 0,
  };
  private statuses: Record<string, number> = {};
  notify?: (kind: Signal, requestId: string) => void;
  constructor(
    private directory?: string,
    private maxBytes = 1024 * 1024,
  ) {}
  record(event: Event) {
    this.events.push(event);
    if (this.events.length > 300) this.events.shift();
    if (this.directory) {
      const file = path.join(this.directory, "events.jsonl");
      try {
        if (fs.existsSync(file) && fs.statSync(file).size >= this.maxBytes) {
          // Three files, <= about 3 MiB. Never store request bodies, paths, IPs or headers.
          if (fs.existsSync(file + ".2")) fs.unlinkSync(file + ".2");
          if (fs.existsSync(file + ".1"))
            fs.renameSync(file + ".1", file + ".2");
          fs.renameSync(file, file + ".1");
        }
        fs.appendFileSync(file, JSON.stringify(event) + "\n", { mode: 0o600 });
      } catch {
        /* Monitoring I/O must not change application authorization or availability. */
      }
    }
    if (event.kind !== "http.request")
      this.notify?.(event.kind as Signal, event.requestId);
  }
  signal(
    kind: Signal,
    source: Event["source"] = "system",
    requestId = crypto.randomUUID(),
  ) {
    if (kind === "authentication.failure") this.totals.authFailures++;
    this.record({ time: new Date().toISOString(), source, kind, requestId });
  }
  middleware(source: "app" | "sso"): RequestHandler {
    return (req, res, next) => {
      const started = performance.now();
      const requestId = crypto.randomUUID(); // Ignore incoming correlation IDs.
      res.locals.requestId = requestId;
      res.setHeader("X-Request-Id", requestId);
      res.once("finish", () => {
        const latencyMs = Math.round((performance.now() - started) * 100) / 100;
        const status = res.statusCode;
        const kind: string =
          status === 401
            ? "authentication.failure"
            : status === 403
              ? "authorization.denied"
              : status === 429
                ? "rate_limited"
                : status >= 500
                  ? "server.error"
                  : "http.request";
        this.totals.requests++;
        this.totals.latency += latencyMs;
        if (status === 401) this.totals.authFailures++;
        if (status === 403) this.totals.denied++;
        if (status >= 500) this.totals.errors++;
        if (status === 429) this.totals.rateLimited++;
        this.statuses[`${Math.floor(status / 100)}xx`] =
          (this.statuses[`${Math.floor(status / 100)}xx`] ?? 0) + 1;
        const minute = Math.floor(Date.now() / 60000) * 60000;
        const bucket = this.buckets.get(minute) ?? {
          time: minute,
          requests: 0,
          errors: 0,
          latency: 0,
        };
        bucket.requests++;
        bucket.errors += Number(status >= 500);
        bucket.latency += latencyMs;
        this.buckets.set(minute, bucket);
        for (const time of this.buckets.keys())
          if (time < minute - 59 * 60000) this.buckets.delete(time);
        // Only route templates authored by us. Keycloak uses a fixed group; no URLs/query strings.
        const route =
          source === "sso"
            ? "keycloak.public"
            : req.route?.path && typeof req.route.path === "string"
              ? `${req.baseUrl}${req.route.path}`.slice(0, 140)
              : "(unmatched)";
        this.record({
          time: new Date().toISOString(),
          source,
          kind,
          requestId,
          method: req.method,
          route,
          status,
          latencyMs,
        });
      });
      next();
    };
  }
  snapshot() {
    return {
      startedAt: new Date(this.started).toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.started) / 1000),
      totals: {
        ...this.totals,
        latency: undefined,
        averageLatencyMs: this.totals.requests
          ? Math.round((this.totals.latency / this.totals.requests) * 100) / 100
          : 0,
      },
      statuses: { ...this.statuses },
      traffic: [...this.buckets.values()].map((b) => ({
        ...b,
        averageLatencyMs: Math.round((b.latency / b.requests) * 100) / 100,
        latency: undefined,
      })),
      events: [...this.events].reverse(),
    };
  }
}
export const telemetry = new Telemetry(
  process.env.BLUE_TEAM_ENABLED === "1" ? process.env.BLUE_TEAM_DIR : undefined,
);
export const requestTelemetry: RequestHandler = (req, res, next) =>
  process.env.BLUE_TEAM_ENABLED === "1"
    ? telemetry.middleware("app")(req, res, next)
    : next();
