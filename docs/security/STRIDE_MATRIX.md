# STRIDE Matrix
| ID | Kategori | Aktor/aset/komponen/alur | Ancaman | Mitigasi aktual | Source dan evidence |
|---|---|---|---|---|---|
| T-S01 | Spoofing | semua role, session, OIDC callback | callback palsu atau sesi curian | state+nonce+PKCE, issuer/audience/expiry/signature, HTTPS, cookie Secure/HttpOnly | oidc.routes.ts; oidc-validation.test.ts; SSO 3 role |
| T-T01 | Tampering | siswa, dokumen, file store | ciphertext diubah/ditukar | AES-256-GCM dengan AAD storage key, nonce acak | encryption.ts; encryption.test.ts; security.integration.test.ts |
| T-T02 | Tampering | siswa, profil/aplikasi | ubah draft milik orang lain atau aplikasi terkunci | resource policy dan SQL ownership/state checks | policy.ts; SQL 002/004; policy.test.ts; live API |
| T-R01 | Repudiation | semua aktor, audit | menyangkal login, submit, verifikasi | correlation ID, DB append-only security events dan audit bisnis dalam SQL transaction | audit.ts; migration 004; 84 SQL assertions |
| T-I01 | Information disclosure | siswa/admin, dokumen | akses file melalui URL publik atau key bocor | storage di luar public; sesi/ownership sebelum download; key 0600; TLS | documents.routes.ts; live download/403 tests |
| T-I02 | Information disclosure | semua role, log | token/password masuk log | metadata allowlist status/UUID saja; safe errors | audit.ts; error.ts; auth/security tests; Gitleaks |
| T-D01 | Denial of service | pengunjung, memory/upload | body/file/login flood | body/multipart limits, rate limiting, OIDC pending map cap+TTL | app.ts; auth.routes.ts; oidc.routes.ts; upload tests |
| T-E01 | Elevation of privilege | siswa/panitia, role DB | client mengirim role admin | register tidak menerima role, DB role source of truth, explicit external identity link | auth.service.ts; requireRole; resource policy; all-role API tests |
| T-E02 | Elevation of privilege | runtime login, DB | runtime memodifikasi audit/credentials | capability auth/runtime terpisah, no direct table grants | privileges.sql; SQL permissions assertions |
Mitigasi bukan jaminan bebas kerentanan. Malware/CDR, key compromise oleh host admin, distributed DoS, dan privileged DBA masih menjadi residual risk.
