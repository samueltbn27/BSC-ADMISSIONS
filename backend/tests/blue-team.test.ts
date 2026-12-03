import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Telemetry } from "../src/blue-team/telemetry.js";
import { TelegramNotifier } from "../src/blue-team/telegram.js";
import { privateMonitorGuard, publicIdpPath } from "../src/blue-team/server.js";

describe("Blue Team privacy and monitoring boundary", () => {
  it("correlates real responses, ignores supplied IDs and never stores secrets/URLs/identities", async () => {
    const telemetry = new Telemetry();
    const app = express();
    app.use(telemetry.middleware("app"));
    app.post("/login", (_req, res) => res.sendStatus(401));
    const result = await request(app)
      .post("/login?token=private-query")
      .set("X-Request-Id", "spoofed")
      .set("Authorization", "Bearer private-header")
      .send({ email: "private@example.test", password: "private-password" });
    const snapshot = telemetry.snapshot();
    expect(snapshot.totals.authFailures).toBe(1);
    expect(snapshot.events[0].requestId).toBe(result.headers["x-request-id"]);
    expect(snapshot.events[0].requestId).not.toBe("spoofed");
    expect(JSON.stringify(snapshot)).not.toMatch(/private-|private@|spoofed/);
  });
  it("bounds memory and rotates local logs", () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "bsc-monitor-"));
    try {
      const telemetry = new Telemetry(directory, 300);
      for (let i = 0; i < 400; i++) telemetry.signal("authorization.denied");
      expect(telemetry.snapshot().events).toHaveLength(300);
      expect(fs.readdirSync(directory)).toHaveLength(3);
      expect(
        fs.statSync(path.join(directory, "events.jsonl")).mode & 0o077,
      ).toBe(0);
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
  it("rejects monitor DNS rebinding, foreign origins and cross-site browser requests", async () => {
    const app = express();
    app.use(privateMonitorGuard);
    app.get("/", (_req, res) => res.json({ ok: true }));
    expect(
      (await request(app).get("/").set("Host", "localhost:9445")).status,
    ).toBe(200);
    for (const headers of [
      { Host: "attacker.example:9445" },
      { Host: "localhost:9445", Origin: "https://evil.example" },
      { Host: "localhost:9445", "Sec-Fetch-Site": "cross-site" },
    ]) {
      expect((await request(app).get("/").set(headers)).status).toBe(403);
    }
  });
  it("exposes only the exercise realm and resources at the SSO proxy", () => {
    expect(
      publicIdpPath("/realms/bsc-blue/.well-known/openid-configuration"),
    ).toBe(true);
    expect(publicIdpPath("/resources/version/login/bsc/css/login.css")).toBe(
      true,
    );
    for (const value of [
      "/admin/",
      "/metrics",
      "/health",
      "/realms/master/",
      "/realms/bsc/",
      "/realms/bsc-blue/../../admin",
      "/resources/%2e%2e/admin",
      "/resources//admin",
      "/resources/..;/admin",
    ])
      expect(publicIdpPath(value)).toBe(false);
  });
});
describe("Optional sanitized Telegram notifications", () => {
  it("works offline when disabled, and handles failures without exposing errors", async () => {
    const disabled = new TelegramNotifier();
    expect(await disabled.notify("service.down")).toBe("disabled");
    const notifier = new TelegramNotifier(
      "123456:" + "x".repeat(30),
      "12345",
      async () => {
        throw new Error("private-token");
      },
    );
    expect(await notifier.notify("service.down")).toBe("failed");
    expect(JSON.stringify(notifier.snapshot())).not.toContain("private-token");
  });
  it("sends fixed labels only and enforces cooldown/global cap", async () => {
    const bodies: string[] = [];
    let now = 100000;
    const notifier = new TelegramNotifier(
      "123456:" + "x".repeat(30),
      "12345",
      async (_url, options) => {
        bodies.push(String(options?.body));
        return new Response('{"ok":true}', { status: 200 });
      },
      () => now,
    );
    expect(
      await notifier.notify("authentication.failure", "password=private"),
    ).toBe("sent");
    expect(bodies[0]).not.toContain("private");
    expect(await notifier.notify("authentication.failure")).toBe("suppressed");
    for (const kind of [
      "authorization.denied",
      "rate_limited",
      "server.error",
      "service.down",
    ] as const)
      expect(await notifier.notify(kind)).toBe("sent");
    expect(await notifier.notify("service.up")).toBe("suppressed");
    now += 61000;
    expect(await notifier.notify("service.up")).toBe("sent");
    expect(await notifier.notify("injected-secret" as never)).toBe(
      "suppressed",
    );
  });
});
