# Audit Trail
Dua lapisan: audit_logs/histori/verifikasi bisnis existing (SQL transaction), dan security_events migration 004 untuk request keamanan.
Fields: UUID event, timestamp server, actor UUID/role nullable anonymous, action, route resource_type, UUID resource_id bila tersedia, success/failure/denied, correlation UUID, metadata allowlist http_status.
HTTP middleware menulis event sebelum JSON response dikirim; audit failure menghasilkan 503 dan mengakhiri session request. Business operation dan supplementary security event bukan satu distributed transaction; business audit existing tetap atomik dalam SQL.
Login success/failure, logout, profile.changed, application.changed/submitted/status_changed, document.uploaded/verified, account.changed, dan authorization.denied berasal dari backend aktual.
OIDC redirect success/failure dicatat eksplisit. Failed login tidak menyimpan email (menghindari PII/enumerasi); actor null sampai identitas terverifikasi.
Error request ID memakai correlation ID yang sama dengan header; nilai client tidak dipercaya.

No passwords, cookies, tokens, query string, form body, filename, isi dokumen atau catatan bebas dalam security metadata.
Runtime hanya execute record/list function; authenticator tidak bisa membaca tabel; hanya admin dapat list. Trigger menolak UPDATE/DELETE/TRUNCATE; migration owner/DBA tetap mampu melakukan DDL, jadi bukan tamper-proof terhadap privileged admin.
Tidak menggunakan hash chain palsu atau tanda tangan yang key-nya berada di tabel yang sama.
Viewer: /admin/audit-log menampilkan security event dan audit bisnis existing. API /api/v1/admin/security-events memiliki paginasi tervalidasi.
Evidence: security.integration.test.ts + 84 SQL assertions + screenshot evidence/audit-trail.png.
Tindak lanjut: retention policy, export ke independent collector, alerting dan audit read-access dokumen yang komprehensif masih OPEN.
