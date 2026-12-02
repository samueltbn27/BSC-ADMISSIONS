# Final demonstration — professional UI

Use synthetic accounts and files only. The active local application is `https://localhost:4443`; Keycloak uses `https://localhost:8443`. A modest test notice is intentionally retained.

## Start without resetting existing data

```sh
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix backend run build
npm --prefix frontend run build
```

For an existing configured demo, terminal A: `python3 scripts/security_demo.py idp`; terminal B: `python3 scripts/security_demo.py start`. Do not start a second copy when either server is running. The provider launcher imports the existing private realm with the BSC login theme; identities and credentials remain unchanged. The frontend build is served by Express, so a separate Vite server is unnecessary.

Only for a machine that has never been configured, follow the setup in `../security/UTS2_SECURITY_MASTER_GUIDE.md`. Do not run reset or regenerate keys to update the design. Public build setting `frontend/.env.example` documents `VITE_APP_ENV`; it has no effect on authorization.

Read credentials privately from `.local/demo/accounts.json` (0600); never put the file or passwords in a screenshot, PR or recording. The existing synthetic fixtures support SSO for all three roles. A newly registered student uses local login until an operator explicitly provisions an issuer/subject mapping; public registration does not create a Keycloak identity.

## Recording sequence

1. Public home: show Penerimaan Murid Baru, actual period, program list, requirements and seven stages. The visual is labelled an illustration, not a school photograph.
2. Daftar → enter a new synthetic email and unique password → Buat akun → Masuk. Do not record the password entry or browser credentials.
3. Biodata diri → complete and save → Pendaftaran → Pendaftaran Baru → select an open period and program → Buat Draft.
4. Kelola Dokumen → upload matching dummy files from `.local/demo/fixtures`; photo must be PNG/JPG. The page shows each actual uploaded status.
5. Kembali ke Pendaftaran → Kirim Pendaftaran → confirm. Show Dikirim and the read-only state.
6. Keluar dari akun → Keluar. At SSO logout, additionally confirm Keluar on the provider page. App and provider logout are separate visible confirmations.
7. Login → Masuk dengan SSO Sekolah → committee fixture → Pendaftaran → locate new student → Detail → Mulai Periksa → confirm.
8. Setujui each document, then Setujui & Verifikasi → confirm. For correction, enter a note first and choose Minta Perbaikan; only use transitions actually offered by the backend.
9. Log out, log in as the synthetic student, open Status pendaftaran. Show updated status, history and notes; dashboard progress also follows actual data.
10. Admin SSO → Jejak aktivitas. Show time, role/actor identifier, action, resource, result and correlation ID. Security and business history have separate pagination. No raw token, password or key is displayed.

For a 60–120 second insert: allocate 15 seconds to public home, 30 to profile/jurusan/upload using a prepared draft, 15 to send, 25 to committee verification and 15 to student status/admin audit. Registration and SSO can be cut between screens; do not speed through secret entry in a visible recording.

To repeat, register a new synthetic student or choose an untouched draft fixture. No database reset is required. Existing reset instructions remain available only for the marked disposable demo.

## Limits

Dashboard aggregates currently cover up to 100 latest records, explicitly labelled. Staff account management lists committee accounts; it is not a full identity administration console. Browser screenshot certificate exceptions are not TLS trust evidence; CLI/Node/PostgreSQL verification uses the local CA. H2 development Keycloak, memory sessions, local storage, no antivirus/CDR, independent audit export and production deployment remain outside this readiness claim.

Red/Blue partner assessment and actual video delivery remain PENDING EXTERNAL EXECUTION. The UI update does not retroactively change Sprint 1 completion dates.
