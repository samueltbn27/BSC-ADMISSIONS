# Diagram arsitektur aktual

Diagram teknis dari source, bukan screenshot runtime atau hasil test. DFD mengikuti auth/policy/SQL/private storage; detail per route dan keterbatasan ada di panduan utama.

## Versi SVG untuk presentasi offline

| Diagram | File lokal |
|---|---|
| DFD dan batas trust | [dfd.svg](dfd.svg) |
| Role, owner dan lifecycle | [rbac-abac.svg](rbac-abac.svg) |
| Authorization code, PKCE dan identitas | [oidc.svg](oidc.svg) |
| File encryption, TLS dan audit | [encryption-audit.svg](encryption-audit.svg) |

SVG memakai teks/vector lokal, tanpa JavaScript, font eksternal atau credential. Empat file dirender di browser dan diperiksa visual. Mermaid di bawah dipertahankan sebagai source diagram yang mudah diedit; SVG dapat dibuka langsung ketika renderer GitHub belum tersedia. Ini ilustrasi teknis berdasarkan source, bukan capture pengujian aplikasi.

## DFD dan trust boundary

```mermaid
flowchart TB
  subgraph U[Browser tidak dipercaya]
    R[React: pengunjung / siswa / panitia / admin]
  end
  subgraph B[Backend HTTPS 4443]
    A[Session dan callback OIDC]
    P[Role / resource policy / validasi input]
    W[API workflow dan pemanggilan SQL]
    C[Enkripsi/dekripsi dokumen]
    E[Security event writer]
  end
  subgraph I[Provider HTTPS 8443]
    K[Keycloak / identitas demo]
  end
  subgraph D[PostgreSQL TLS 55441]
    F[Auth/runtime functions dan privilege terpisah]
    T[(Data bisnis / histori / security events)]
  end
  subgraph L[Filesystem privat]
    S[(Ciphertext dokumen)]
    Q[(Key AES dan sertifikat/key TLS)]
  end
  R -->|HTTPS + cookie HttpOnly| A --> P --> W
  R <-->|authorization redirect / code| K
  A <-->|discovery / token / JWKS| K
  W --> F --> T
  W --> C --> S
  Q --> C
  W --> E --> F
```

## RBAC dan ABAC

```mermaid
flowchart LR
  R[Request + opaque session cookie] --> A[requireAuth: session dan akun DB aktif]
  A --> G[requireRole bila route memerlukannya]
  G --> Q[Ambil owner/status dari SQL]
  Q --> P[Policy default deny untuk action terkait]
  P --> F[Fungsi SQL memeriksa lagi dan bertransaksi]
  F --> O[Data sah atau error aman]
```

## OAuth 2.0 dan OIDC

```mermaid
sequenceDiagram
  actor U as Siswa/Panitia/Admin
  participant R as Browser React
  participant B as Backend BSC
  participant K as Keycloak HTTPS
  participant D as PostgreSQL
  U->>R: Masuk dengan SSO Sekolah
  R->>B: GET /auth/oidc/login
  B->>B: Simpan verifier, state, nonce, binding (TTL)
  B-->>R: Redirect authorization + PKCE challenge
  R->>K: Login pada provider
  K-->>R: Authorization code + state
  R->>B: Callback dengan flow binding
  B->>B: Konsumsi flow satu kali
  B->>K: Code + PKCE verifier (back channel)
  K-->>B: Token response
  B->>B: Validasi claims, nonce dan JWKS signature
  B->>D: resolve_identity(issuer, subject)
  D-->>B: UUID akun + role bisnis
  B->>D: Catat oidc.login
  B-->>R: Opaque cookie sesi + redirect dashboard
```

## Encryption dan Audit Trail

```mermaid
flowchart LR
  U[Upload lewat HTTPS] --> A[Auth + role + owner/status SQL]
  A --> V[Validasi ukuran, MIME, ekstensi dan konten]
  V --> C[AES-256-GCM + nonce acak + AAD storage key]
  C --> S[(Private ciphertext file)]
  C --> M[Metadata dokumen melalui SQL]
  M --> T[(Audit bisnis dalam transaksi SQL)]
  M --> E[Security event sebelum JSON response]
  E --> L[(Append-only security events)]
  L --> AD[Admin Jejak aktivitas]
  S --> D[Authorized download lalu dekripsi di memori]
  D --> R[Attachment melalui HTTPS]
```
