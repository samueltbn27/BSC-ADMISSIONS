# Threat Model — arsitektur aktual
Aset: identitas/password hash, cookie sesi, profil siswa, jurusan/periode, dokumen, keputusan verifikasi, histori dan audit, private key TLS/AES.
Entry points: halaman publik; REST /api/v1; callback OIDC; upload multipart; download privat; tooling DBA; workflow.
Data store: PostgreSQL bsc, folder upload privat, session/pending OIDC memory, key files, provider H2 lokal.
Batas trust: browser ↔ backend, backend ↔ provider, backend ↔ DB, backend ↔ filesystem/key store, developer ↔ CI/Git.
Ancaman yang diperhitungkan: siswa mencoba ID orang lain, input/parameter role palsu, pencurian cookie, file palsu/diubah, callback palsu/replay, log tampering, resource exhaustion.

## Context diagram
```mermaid
flowchart LR
  V[Pengunjung] -->|HTTPS katalog| B[BSC Admissions]
  S[Siswa] -->|HTTPS biodata dan dokumen| B
  P[Panitia] -->|HTTPS verifikasi| B
  A[Admin] -->|HTTPS administrasi dan audit| B
  B <-->|OIDC Code + PKCE melalui browser| K[Keycloak]
  D[DBA dan maintainer] -->|tooling lokal terotorisasi| B
```

## Level 1 DFD dan trust boundaries
```mermaid
flowchart TB
 subgraph U[Browser tidak dipercaya]
   R[React UI]
 end
 subgraph APP[Backend loopback HTTPS 4443]
   AUTH[Session + OIDC callback]
   POL[RBAC ABAC + Zod]
   API[Workflow API]
   CR[AES-GCM storage]
   AU[Security event writer]
 end
 subgraph IDP[Provider HTTPS 8443]
   KC[Keycloak]
   H2[(Identity demo H2)]
 end
 subgraph DB[PostgreSQL TLS 55441]
   FN[SECURITY DEFINER API dan auth functions]
   DATA[(Profiles applications documents audit)]
 end
 subgraph FS[Private owner-only filesystem]
   DOC[(Ciphertext files)]
   KEY[(AES and TLS key files)]
 end
 R -->|cookie HttpOnly| AUTH --> POL --> API
 AUTH <-->|discovery token endpoint JWKS| KC --> H2
 R <-->|authorization redirect + code| KC
 API --> FN --> DATA
 API --> CR --> DOC
 KEY --> CR
 API --> AU --> FN
```
DBA provisioning menautkan issuer+subject ke UUID akun aplikasi. Tidak ada API browser untuk menautkan identitas.
Detail mitigasi dan bukti ada di STRIDE_MATRIX.md; penilaian risiko di RISK_REGISTER.md.
