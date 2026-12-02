# Risk Register
Metode: likelihood (L) dan impact (I) masing-masing 1 rendah, 2 sedang, 3 tinggi. Skor L×I: 1–2 rendah, 3–4 sedang, 6–9 tinggi. Residual dinilai setelah kontrol yang benar-benar diimplementasikan.
| Threat | Aset/aktor/komponen | L/I awal | Risk awal | Existing control | Proposed / implemented mitigation | Residual L/I | Bukti | Status |
|---|---|---|---|---|---|---|---|---|
| T-S01 | identity; semua role; callback/session | 3/3 | 9 tinggi | Argon2id/session | OIDC PKCE+nonce+state+JWKS dan TLS terpasang | 1/3=3 | OIDC tests/browser | PASS |
| T-T01 | document; siswa; disk | 2/3 | 6 tinggi | private storage | AES-GCM envelope dan context binding terpasang | 1/3=3 | encryption tests/live file check | PASS |
| T-T02 | profile/application; siswa/panitia; API | 3/3 | 9 tinggi | SQL owner/status | central policy + negative matrix terpasang | 1/3=3 | policy/live API/SQL | PASS |
| T-R01 | audit; seluruh aktor; DB | 2/3 | 6 tinggi | business audit SQL | append-only security events + viewer terpasang | 1/3=3 | 84 assertions/audit screenshot | PASS; DBA dapat DDL |
| T-I01 | PII/documents; seluruh role; network/disk | 3/3 | 9 tinggi | private file + RBAC | verified TLS app/IdP/DB; ciphertext; FileVault host ON | 1/3=3 | TLS DAST, pg_stat_ssl, fdesetup | PARTIAL: backup/remote disk belum teruji |
| T-I02 | credentials/PII; semua role; error/audit | 2/3 | 6 tinggi | safe error middleware | audit allowlist identifiers/status; tidak menyimpan body/token | 1/3=3 | audit.test.ts, integration log minimization, Gitleaks | PASS; debug logging operational review tetap diperlukan |
| T-D01 | availability; publik; app | 3/2 | 6 tinggi | body/rate limits | bounded OIDC flow memory, capped upload terpasang | 2/2=4 | source/tests | PARTIAL: load/distributed flood NOT RUN |
| T-E01 | role; siswa/panitia; API/IdP | 3/3 | 9 tinggi | middleware/SQL | explicit identity link; ignore token role; default deny | 1/3=3 | 3-role SSO/RBAC | PASS |
| T-E02 | audit/credential; operator; DB | 2/3 | 6 tinggi | capability isolation | restricted functions, no table writes, audit trigger | 1/3=3 | SQL tests | PASS; backend/DBA compromise residual |
| R-KEY | encryption key; operator; host | 2/3 | 6 tinggi | mode 0600 | separate key directory; no Git; fail on bad key | 2/3=6 | key tests | OPEN: KMS, rotation/restore exercise |
| R-UPLOAD | malicious files; staff; parser | 2/3 | 6 tinggi | type/content parsing | AES/privacy access installed; AV/CDR deferred | 2/3=6 | upload live tests | OPEN |
Owner tindak lanjut: tim DevSecOps/DBA untuk secrets/backups, backend untuk session store/rate limits, QA untuk browser CI dan assessment antarkelompok. Penanggung jawab individual dikonfirmasi tim; tidak mengarang persetujuan reviewer.
