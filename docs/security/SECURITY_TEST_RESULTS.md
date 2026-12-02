# Security test results

Eksekusi lokal 2 Desember 2026, macOS Apple Silicon, Node 24, PostgreSQL 18 disposable port 55441. Seluruh data sintetis. Laporan scanner mentah di `.local/security/reports/` diabaikan Git; ringkasan ini dan screenshot aman menjadi bukti yang dapat dibagikan. Ulangi dengan perintah berikut untuk menghasilkan log sendiri.

| Check / command | Actual result | Batas bukti |
|---|---|---|
| `cd backend && RUN_DB_TESTS=1 RUN_SECURITY_TESTS=1 npm test` | PASS, 44 tests / 10 files, tanpa skip | Vitest/Supertest, API integrasi DB dan filesystem; bukan seluruh interaksi UI |
| `python3 scripts/demo.py test-db` | PASS, 84 SQL assertions; concurrent/repeat migration, repeat seed, checksum rejection, rollback/reapply dan data-loss guard | Scratch DB terpisah, bukan reset data pengguna |
| `python3 -m unittest discover -s tests -p 'test_*.py' -v` | PASS, 4 tests | Termasuk secret 0600 dan penolakan symlink |
| Backend `npm run typecheck`, `npm run build` | PASS | TypeScript static checks/build, bukan ESLint |
| Frontend `npm run build` | PASS | tsc + Vite; warning bundle 523 kB dan annotation Zod masih ada |
| Backend/frontend `npm audit --json` | PASS, masing-masing 0 vulnerabilities | Snapshot registry saat run, bukan jaminan bebas kerentanan |
| Semgrep 1.187.0, `security/semgrep.yml`, empat rules | PASS, 0 findings | Rules terbatas; community scan dan triage dijelaskan di bawah |
| Bandit 1.9.4 full scripts | PARTIAL: 0 high, 14 medium, 29 low | Findings ditriase di FINDINGS_REGISTER; gate high-only `-lll` PASS, bukan zero-finding scan |
| Gitleaks 8.30.1 directory dan Git-history scan | PASS, 0 leaks pada scope source/config dan 36 commit baseline | `.local`, node_modules, dist dan runtime .env dikecualikan pada directory scan; full history scan tanpa pengecualian config lokal |
| `python3 scripts/security_baseline.py` | PASS, 9 bounded HTTPS checks dengan CA diverifikasi | Custom DAST smoke, **bukan OWASP ZAP atau pentest lengkap** |
| Browser Keycloak 26.4.7 nyata | PASS smoke: tiga role diarahkan ke dashboard, siswa/panitia audit API 403, logout app+provider dan auth/me 401 | Ego browser lokal, bukan browser CI. Automation mengabaikan warning CA pada tab; CLI/backend memverifikasi CA. Manual perlu trust CA lokal |
| PostgreSQL active connections / host encryption | PASS observasi: runtime/auth TLSv1.3 AES-256-GCM; FileVault On | Socket DBA lokal tidak TLS; disk/backup lain belum diverifikasi |
| GitHub Actions | Lihat status final pada PR/delivery | Jangan menyamakan YAML atau run lokal dengan workflow remote PASS |
| Local CI database provisioning parity | PASS: fresh PostgreSQL 18 cluster pada port 5432, archived checkout terpisah, `test_database.py` → `ci_security_database.py` → 44 tests | Memverifikasi provisioning CI dari awal; bukan GitHub Actions run. Tidak menyalin .env atau mengubah database demo 55441 |
| Red/Blue antarkelompok dan video | PENDING EXTERNAL EXECUTION | Tidak ada bukti pelaksanaan; bukan kegagalan aplikasi |

## Test scope

- Existing Argon2id, sesi, registrasi/login valid/invalid, inactive user, safe errors, CSRF, RBAC dan validasi tetap dijalankan.
- `policy.test.ts`: seluruh role, owner berbeda, state terkunci, missing resource dan unknown action.
- `encryption.test.ts`: random nonce, roundtrip, key salah, AAD salah, tag/ciphertext tamper, plaintext ditolak; missing/weak/symlink key ditolak.
- `oidc-validation.test.ts`: memakai protokol `openid-client` dan signed JWT/JWKS fixture lokal: positif serta penolakan issuer, audience, expiration, nonce, state dan signature. Ini unit/protocol test; bukti provider nyata berasal dari browser terpisah.
- `security.integration.test.ts`: register, tiga role, ownership, profile, duplicate 409, incomplete submit 400, upload valid/fake, ciphertext disk `BSCENC01`, download identik, lintas pemilik 403, submit, edit setelah submit 403, panitia under_review → approve → verified, audit safe, direct table access ditolak, logout 401.
- Dua DB tests lama tidak skipped pada run penuh. Satu suite security baru juga opt-in. Run unit CI tanpa environment sengaja melewati ketiganya; job database menyalakannya.
- Audit SQL memverifikasi schema, role privilege dan immutable update/delete/truncate. Tidak mengklaim DBA tidak dapat menonaktifkan trigger atau memodifikasi DDL.
- `audit.test.ts` menambah tiga test: metadata minimization, denied GET versus successful read, serta audit failure 503 dengan session revocation dan error redaction.

## Scanner tambahan dan remediation

Community scan: `semgrep scan --config p/owasp-top-ten --config p/typescript --config p/python backend/src frontend/src scripts`. Run awal menemukan dua finding dan dua partial-parse warnings. AES-GCM diperbaiki dengan `authTagLength:16`; JSX ampersand ditulis entity untuk parser. Unduhan biner diperketat dengan MIME allowlist pada read; annotation terarah menjelaskan false positive XSS karena attachment, nosniff, validated bytes dan authorization. Retest aktual: **231 rules, 90 targets, 0 findings, 0 parse errors**, parsed lines ~100%. Rules registry dapat berubah; custom gate tetap tersedia offline setelah tools terpasang.

TLS certificate awal belum memiliki Authority Key Identifier yang diwajibkan Python 3.15 strict verification. Generator diperbaiki dengan AKI/SKI/key usage; CA dan leaf lokal diterbitkan ulang, kemudian DAST 9 checks lulus dengan trust CA eksplisit. Jangan menggunakan `NODE_TLS_REJECT_UNAUTHORIZED=0` atau menyatakan browser bypass sebagai verifikasi sertifikat.

## Perintah reproduksi tambahan

```sh
semgrep scan --config security/semgrep.yml --error backend/src frontend/src scripts
.local/security/scanners/bin/bandit -r scripts -lll
gitleaks dir . --config security/gitleaks.toml --redact
gitleaks git . --redact
npm --prefix backend audit --audit-level=high
npm --prefix frontend audit --audit-level=high
python3 scripts/security_baseline.py --base https://localhost:4443 --ca .local/security/ca.pem
```

Screenshot nyata: `evidence/oidc-login.png`, `oidc-student.png`, `oidc-committee.png`, `oidc-admin.png`, `audit-trail.png`. Ditinjau visual: hanya data sintetis; tidak ada password/token/key. Angka tabel dapat bertambah setelah integration tests.
