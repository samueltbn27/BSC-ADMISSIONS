# OAuth 2.0 dan OpenID Connect
OAuth 2.0 memberi framework delegated authorization (authorization code/token exchange). OIDC menambahkan identitas (openid scope, signed ID token). SSO ini menggunakan kedua standar, bukan mengganti login dengan JWT buatan sendiri.
Provider dipilih: Keycloak 26.4.7 ARM64 image, digest saat pull sha256:9409c59bdfb65dbffa20b11e6f18b8abb9281d480c7ca402f51ed3d5977e6007. Docker/OrbStack tersedia di host; H2 disposable dipilih untuk mengurangi resource demo. Deployment produksi perlu database/provider dan hardening terpisah.

## Flow
1. UI mengarahkan ke GET /api/v1/auth/oidc/login.
2. openid-client v6 melakukan discovery dari issuer konfigurasi dan membangun authorization request.
3. Backend membuat verifier PKCE S256, state, nonce. Server menyimpan flow dengan TTL 5 menit, cookie binding Secure/HttpOnly/SameSite=Lax; maksimal 1000 pending.
4. Browser login ke Keycloak HTTPS.
5. Callback mengambil binding dan menghapus pending flow (sekali pakai).
6. authorizationCodeGrant memvalidasi state/nonce, menukar code+verifier, memvalidasi issuer/audience/expiry; enableNonRepudiationChecks memverifikasi ID-token signature terhadap JWKS.
7. bsc_auth.resolve_identity(issuer,subject) mengembalikan akun aplikasi aktif yang sudah ditautkan DBA.
8. Backend membuat session cookie baru, mencatat oidc.login, lalu redirect /dashboard. Token tidak dikirim ke React/localStorage.
9. POST /auth/logout menghapus sesi aplikasi; untuk sesi OIDC mengarahkan ke end_session_endpoint. Keycloak meminta konfirmasi Logout; browser kembali /login.

Identity source of truth: Keycloak issuer+subject; hubungan akun dan seluruh role/atribut bisnis: PostgreSQL. Claim email/role tidak digunakan untuk auto-link/promosi.
Registrasi publik tetap hanya applicant lokal. Untuk akun baru SSO, operator harus membuat akun provider dan link eksplisit lewat prosedur DBA; tidak ada self-link endpoint.
Runtime tidak bisa membaca external_identities secara langsung; hanya authenticator dapat resolve_identity.
Konfigurasi real di .local/security/realm.json (0600), dibuat dari akun sintetis dan diabaikan Git. Tidak ada client secret karena public client + PKCE; implicit/direct password grants dimatikan.

## Verifikasi
- Browser: login dan dashboard siswa, panitia, admin; logout aplikasi 401 dan provider meminta login kembali.
- Unit protokol: token benar serta issuer/audience/exp/nonce/state/signature salah (oidc-validation.test.ts). Fixture unit bukan bukti provider live.
- Callback tanpa flow ditolak 401 pada DAST.
- Semua protected route tetap memeriksa DB account active/role/password timestamp.
- TLS provider: curl --cacert .local/security/ca.pem .../.well-known/openid-configuration.
- Referensi library: https://github.com/panva/openid-client ; provider: https://www.keycloak.org/server/containers

Batas: tanpa refresh-token persistence, back-channel logout, MFA, email/recovery, atau distributed session store. Local/password auth masih tersedia; jangan mengklaim kebijakan SSO-only/MFA.
