import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ShieldCheck,
  RefreshCw,
  Pause,
  Play,
  ExternalLink,
  Server,
  Clock3,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/shared/brand";

interface SecurityEvent {
  time: string;
  source: string;
  kind: string;
  requestId: string;
  method?: string;
  route?: string;
  status?: number;
  latencyMs?: number;
}
interface Snapshot {
  uptimeSeconds: number;
  memoryMb: number;
  appUrl: string;
  totals: {
    requests: number;
    authFailures: number;
    denied: number;
    errors: number;
    rateLimited: number;
    averageLatencyMs: number;
  };
  statuses: Record<string, number>;
  traffic: {
    time: number;
    requests: number;
    errors: number;
    averageLatencyMs: number;
  }[];
  services: Record<string, { up: boolean; checkedAt: string }>;
  events: SecurityEvent[];
  auditAvailable: boolean;
  audit: {
    occurred_at: string;
    actor_role: string | null;
    action: string;
    result: string;
    correlation_id: string;
  }[];
  businessAudit: { occurred_at: string; action: string; entity_type: string }[];
  telegram: {
    enabled: boolean;
    sent: number;
    failed: number;
    suppressed: number;
  };
}
const time = (value: string | number) =>
  new Date(value).toLocaleTimeString("id-ID", { hour12: false });
const label: Record<string, string> = {
  "http.request": "Permintaan HTTP",
  "authentication.failure": "Autentikasi gagal",
  "authorization.denied": "Akses ditolak",
  "server.error": "Kesalahan server",
  rate_limited: "Rate limit aktif",
  "service.up": "Layanan tersedia",
  "service.down": "Layanan tidak tersedia",
};
function Status({ up, children }: { up: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${up ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${up ? "bg-emerald-600" : "bg-amber-600"}`}
      />
      {children}
    </span>
  );
}
export default function BlueTeam() {
  const [paused, setPaused] = useState(false),
    [signals, setSignals] = useState(true),
    [tab, setTab] = useState<"live" | "audit">("live");
  const query = useQuery<Snapshot>({
    queryKey: ["blue-team"],
    queryFn: async () => {
      const response = await fetch("/_blue/snapshot", {
        cache: "no-store",
        credentials: "omit",
      });
      if (!response.ok)
        throw new Error("Monitoring hanya tersedia pada URL privat operator.");
      return response.json();
    },
    refetchInterval: paused ? false : 3000,
    retry: false,
  });
  const data = query.data;
  const events = (data?.events ?? [])
    .filter((e) => !signals || e.kind !== "http.request")
    .slice(0, 12);
  const points = data?.traffic ?? [],
    peak = Math.max(1, ...points.map((p) => p.requests));
  const chart = points
    .map(
      (p, i) =>
        `${24 + (i * 852) / Math.max(1, points.length - 1)},${144 - (p.requests / peak) * 116}`,
    )
    .join(" ");
  return (
    <div className="min-h-screen bg-[var(--canvas)]">
      <a href="#monitor-main" className="skip-link">
        Lewati ke konten
      </a>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Brand compact />
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <ShieldCheck className="h-4 w-4" /> Monitoring privat · Laptop
            operator
          </div>
        </div>
      </header>
      <main
        id="monitor-main"
        className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8"
      >
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl text-primary-900">Blue Team monitor</h1>
            <p className="mt-2 text-sm text-slate-600">
              Pantau sesi pengujian LAN dengan data aktual. Sinyal keamanan
              perlu ditinjau, bukan insiden terkonfirmasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setPaused((v) => !v)}>
              {paused ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
              {paused ? "Lanjutkan" : "Jeda"}
            </Button>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => query.refetch()}
            >
              <RefreshCw className="h-4 w-4" />
              Perbarui
            </Button>
          </div>
        </div>
        {query.isError && (
          <div
            role="alert"
            className="panel mb-6 border-amber-200 p-5 text-sm text-amber-900"
          >
            Koneksi monitoring terputus. Pastikan mode Blue Team aktif di laptop
            ini.
            {data &&
              " Data di bawah adalah hasil terakhir, bukan kondisi terkini."}
          </div>
        )}
        {!data ? (
          <Card>
            <CardContent>
              <p role="status">
                {query.isLoading
                  ? "Menghubungkan ke monitoring privat…"
                  : "Buka https://localhost:9445/blue-team setelah menjalankan scripts/blue_team.py start."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
              <Status up={!query.isError}>
                Monitor{" "}
                {query.isError ? "terputus" : paused ? "dijeda" : "terhubung"}
              </Status>
              {["database", "keycloak"].map((name) => (
                <Status key={name} up={data.services[name]?.up ?? false}>
                  {name === "database" ? "PostgreSQL" : "Keycloak"}{" "}
                  {data.services[name]?.up ? "tersedia" : "belum tersedia"}
                </Status>
              ))}
              <span className="ml-auto flex items-center gap-2 text-xs text-slate-600">
                <Clock3 className="h-4 w-4" />
                Uptime {Math.floor(data.uptimeSeconds / 60)}m{" "}
                {data.uptimeSeconds % 60}s
              </span>
            </div>
            <section
              aria-label="Ringkasan aktivitas"
              className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {[
                [
                  "Permintaan HTTP",
                  data.totals.requests.toLocaleString("id-ID"),
                  "Aplikasi dan proxy SSO sejak startup",
                ],
                [
                  "Autentikasi gagal",
                  data.totals.authFailures,
                  "HTTP 401 dan event gagal Keycloak",
                ],
                ["Akses ditolak", data.totals.denied, "Respons HTTP 403"],
                [
                  "Latensi rata-rata",
                  `${data.totals.averageLatencyMs} ms`,
                  `${data.totals.errors} server error · ${data.totals.rateLimited} rate limited`,
                ],
              ].map(([title, value, hint]) => (
                <Card key={title}>
                  <CardContent>
                    <p className="text-sm text-slate-600">{title}</p>
                    <p className="my-3 text-3xl font-semibold tabular-nums text-primary-900">
                      {value}
                    </p>
                    <p className="text-xs text-slate-600">{hint}</p>
                  </CardContent>
                </Card>
              ))}
            </section>
            <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
              <Card>
                <CardContent>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold">
                        Traffic selama sesi
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        Permintaan per menit · Maksimal 60 menit terakhir
                      </p>
                    </div>
                    <Activity className="h-5 w-5 text-primary-700" />
                  </div>
                  {points.length ? (
                    <>
                      <svg
                        className="mt-5 h-44 w-full"
                        viewBox="0 0 900 168"
                        role="img"
                        aria-label={`Traffic aktual, puncak ${peak} permintaan per menit`}
                      >
                        <title>Traffic HTTP aktual</title>
                        <path d="M24 144H876" stroke="#dce2e8" />
                        <polyline
                          points={chart}
                          fill="none"
                          stroke="#315fa8"
                          strokeWidth="3"
                          vectorEffect="non-scaling-stroke"
                        />
                        {points.map((p, i) => (
                          <circle
                            key={p.time}
                            cx={24 + (i * 852) / Math.max(1, points.length - 1)}
                            cy={144 - (p.requests / peak) * 116}
                            r="4"
                            fill="#315fa8"
                          >
                            <title>
                              {time(p.time)}: {p.requests} permintaan
                            </title>
                          </circle>
                        ))}
                      </svg>
                      <div className="flex justify-between text-xs text-slate-600">
                        <span>{time(points[0]!.time)}</span>
                        <span>Puncak {peak} / menit</span>
                        <span>{time(points[points.length - 1]!.time)}</span>
                      </div>
                    </>
                  ) : (
                    <p className="py-16 text-center text-sm text-slate-600">
                      Belum ada traffic. Buka aplikasi LAN untuk memulai.
                    </p>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <h2 className="text-base font-semibold">Kondisi layanan</h2>
                  <dl className="mt-4 space-y-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-slate-600">Memori proses</dt>
                      <dd>{data.memoryMb} MB</dd>
                    </div>
                    {["2xx", "3xx", "4xx", "5xx"].map((code) => (
                      <div key={code} className="flex justify-between">
                        <dt className="text-slate-600">Respons {code}</dt>
                        <dd className="tabular-nums">
                          {data.statuses[code] ?? 0}
                        </dd>
                      </div>
                    ))}
                    <div className="border-t border-slate-100 pt-4">
                      <dt className="mb-1 text-slate-600">Telegram opsional</dt>
                      <dd>
                        {data.telegram.enabled ? "Dikonfigurasi" : "Nonaktif"} ·{" "}
                        {data.telegram.sent} terkirim
                      </dd>
                      <dd className="mt-1 text-xs text-slate-600">
                        {data.telegram.failed} gagal ·{" "}
                        {data.telegram.suppressed} ditahan cooldown
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                <div
                  className="flex gap-2"
                  role="group"
                  aria-label="Jenis bukti"
                >
                  <Button
                    variant={tab === "live" ? "primary" : "outline"}
                    onClick={() => setTab("live")}
                  >
                    Live events
                  </Button>
                  <Button
                    variant={tab === "audit" ? "primary" : "outline"}
                    onClick={() => setTab("audit")}
                  >
                    Audit database
                  </Button>
                </div>
                {tab === "live" && (
                  <label className="flex min-h-11 items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={signals}
                      onChange={(e) => setSignals(e.target.checked)}
                    />
                    Hanya sinyal keamanan
                  </label>
                )}
              </div>
              {tab === "live" ? (
                events.length ? (
                  <div
                    className="table-region"
                    tabIndex={0}
                    role="region"
                    aria-label="Live security events"
                  >
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr>
                          {[
                            "Waktu / sumber",
                            "Aktivitas",
                            "Respons",
                            "ID korelasi",
                          ].map((t) => (
                            <th
                              key={t}
                              className="px-5 py-3 font-medium text-slate-600"
                            >
                              {t}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {events.map((e, i) => (
                          <tr
                            key={e.requestId + i}
                            className="border-t border-slate-100"
                          >
                            <td className="px-5 py-4">
                              <p>{time(e.time)}</p>
                              <p className="text-xs text-slate-600">
                                {e.source}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-medium">
                                {label[e.kind] ?? e.kind}
                              </p>
                              <p className="mt-1 text-xs text-slate-600">
                                {e.method} {e.route}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <p>{e.status ?? "—"}</p>
                              <p className="text-xs text-slate-600">
                                {e.latencyMs === undefined
                                  ? "—"
                                  : `${e.latencyMs} ms`}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <code className="break-all text-xs text-slate-600">
                                {e.requestId}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="px-5 py-12 text-center text-sm text-slate-600">
                    Belum ada {signals ? "sinyal keamanan" : "permintaan"} dalam
                    buffer monitoring.
                  </p>
                )
              ) : !data.auditAvailable ? (
                <p role="status" className="p-5 text-sm text-amber-900">
                  Audit database sementara tidak tersedia. Penegakan audit
                  aplikasi tetap mengikuti kontrol backend.
                </p>
              ) : (
                <>
                  <div
                    className="table-region"
                    tabIndex={0}
                    role="region"
                    aria-label="Audit keamanan database"
                  >
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr>
                          {[
                            "Waktu",
                            "Aktivitas / peran",
                            "Hasil",
                            "ID korelasi",
                          ].map((t) => (
                            <th
                              key={t}
                              className="px-5 py-3 font-medium text-slate-600"
                            >
                              {t}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.audit.slice(0, 12).map((e, i) => (
                          <tr key={i} className="border-t border-slate-100">
                            <td className="px-5 py-4">{time(e.occurred_at)}</td>
                            <td className="px-5 py-4">
                              <p>{e.action}</p>
                              <p className="text-xs text-slate-600">
                                {e.actor_role ?? "Tamu"}
                              </p>
                            </td>
                            <td className="px-5 py-4">{e.result}</td>
                            <td className="px-5 py-4">
                              <code className="break-all text-xs text-slate-600">
                                {e.correlation_id}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="border-t border-slate-200 p-5 text-sm">
                    <h3 className="mb-3 font-semibold">
                      Perubahan data penerimaan
                    </h3>
                    {data.businessAudit.slice(0, 5).map((e, i) => (
                      <p
                        className="my-2 flex flex-wrap justify-between gap-3 text-slate-600"
                        key={i}
                      >
                        <span>
                          {e.action} · {e.entity_type}
                        </span>
                        <span>{time(e.occurred_at)}</span>
                      </p>
                    ))}
                  </div>
                </>
              )}
              <p className="border-t border-slate-100 px-5 py-4 text-xs text-slate-600">
                Polling 3 detik · Buffer 300 event · Log lokal maksimal sekitar
                3 MB · Request body, credential, dan identitas pribadi tidak
                dikumpulkan.
              </p>
            </Card>
            <footer className="flex flex-wrap items-center justify-between gap-4 py-7 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Server className="h-4 w-4" />
                Lingkungan sintetis terisolasi · Akses monitoring hanya loopback
              </p>
              <a
                href={data.appUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary-800"
              >
                Buka aplikasi LAN
                <ExternalLink className="h-4 w-4" />
              </a>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
