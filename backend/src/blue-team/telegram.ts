import type { Signal } from "./telemetry.js";

const LABELS: Record<Signal, string> = {
  "authentication.failure": "Sinyal autentikasi gagal",
  "authorization.denied": "Sinyal akses ditolak",
  rate_limited: "Pembatasan permintaan aktif",
  "server.error": "Sinyal kesalahan server",
  "service.up": "Layanan kembali tersedia",
  "service.down": "Layanan tidak tersedia",
  "notification.test": "Tes notifikasi operator",
};
export class TelegramNotifier {
  private last = new Map<string, number>();
  private attempts: number[] = [];
  private busy = false;
  readonly counters = { sent: 0, failed: 0, suppressed: 0 };
  readonly enabled: boolean;
  constructor(
    private token = "",
    private chat = "",
    private send: typeof fetch = fetch,
    private now = Date.now,
  ) {
    this.enabled =
      /^\d{5,20}:[A-Za-z0-9_-]{20,100}$/.test(token) &&
      /^-?\d{1,20}$/.test(chat);
  }
  async notify(
    kind: Signal,
    requestId = "",
  ): Promise<"disabled" | "sent" | "suppressed" | "failed"> {
    if (!this.enabled) return "disabled";
    if (!Object.hasOwn(LABELS, kind)) return "suppressed";
    const now = this.now();
    this.attempts = this.attempts.filter((t) => now - t < 60000);
    if (
      this.busy ||
      this.attempts.length >= 5 ||
      now - (this.last.get(kind) ?? -Infinity) < 60000
    ) {
      this.counters.suppressed++;
      return "suppressed";
    }
    this.last.set(kind, now);
    this.attempts.push(now);
    this.busy = true;
    const correlation = /^[0-9a-f-]{36}$/i.test(requestId)
      ? `\nKorelasi: ${requestId}`
      : "";
    try {
      // Static text only; never accept caller-supplied messages, URLs, identities or exception text.
      const response = await this.send(
        `https://api.telegram.org/bot${this.token}/sendMessage`,
        {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(3000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: this.chat,
            text: `BSC Blue Team | ${LABELS[kind]}\nSinyal perlu ditinjau; bukan insiden terkonfirmasi.${correlation}`,
            protect_content: true,
            link_preview_options: { is_disabled: true },
          }),
        },
      );
      if (
        !response.ok ||
        ((await response.json()) as { ok?: boolean }).ok !== true
      )
        throw new Error("Notification unavailable");
      this.counters.sent++;
      return "sent";
    } catch {
      this.counters.failed++;
      return "failed";
    } finally {
      this.busy = false;
    }
  }
  snapshot() {
    return { enabled: this.enabled, ...this.counters };
  }
}
