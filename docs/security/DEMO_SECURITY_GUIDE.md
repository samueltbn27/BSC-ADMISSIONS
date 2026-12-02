# Panduan demo keamanan lokal

UI terbaru dan urutan klik: [Final Demo Guide](../design/FINAL_DEMO_GUIDE.md). Audit Log kini bernama **Jejak aktivitas**; dashboard siswa bernama **Ringkasan**. Screenshot keamanan lama dipertahankan sebagai evidence sebelum redesign. Untuk branch terintegrasi gunakan `feature/professional-ui-ux`; instruksi checkout security di bawah adalah jalur historis.

Baca startup lengkap pada `UTS2_SECURITY_MASTER_GUIDE.md`. Gunakan data sintetis; jangan tampilkan file akun/realm, `.env`, private key, cookie, ID/access token atau query berisi password.

## Menjalankan

```sh
git switch feature/uts2-security
npm --prefix backend ci
npm --prefix frontend ci
# Jika cluster demo belum pernah dibuat:
python3 scripts/demo.py setup
# Stop server Demo V1 terlebih dahulu; tidak mereset database:
python3 scripts/security_demo.py setup
npm --prefix backend run build
npm --prefix frontend run build
```

Terminal A: `python3 scripts/security_demo.py idp`; tunggu Keycloak realm bsc siap.
Terminal B: `python3 scripts/security_demo.py start`.
Frontend production disajikan oleh backend yang sama: https://localhost:4443. Tidak perlu Vite dev server. Provider https://localhost:8443/realms/bsc. Database cluster 55441, hanya lokal.

Ambil kredensial dari `.local/demo/accounts.json` melalui editor lokal privat. Email contoh siswa `siswa.demo@example.test`, panitia `panitia.demo@example.test`, admin `admin.demo@example.test`; password acak lokal. Siswa registrasi publik hanya mendapat role applicant dan login lokal; penautan SSO akun baru memerlukan DBA. Setup provider hanya menautkan fixture demo yang dibuat script, tidak membuka registrasi staff.

CA `.local/security/ca.pem` perlu dipercaya browser secara lokal untuk aplikasi dan provider. Private key tidak diimpor/dibagikan. Browser otomatis saat verifikasi memakai exception sertifikat pada tab, sehingga bukan bukti trust browser; CLI/Node/PostgreSQL memakai CA verification. Sertifikat berumur 30 hari; perbarui CA/leaf secara offline sebelum habis dan trust ulang. Jangan mengganti document.key saat memperbarui TLS.

## Urutan demonstrasi

1. Landing → Login → Masuk dengan SSO Sekolah → login Keycloak sebagai siswa → dashboard siswa. Tunjukkan label Calon Siswa.
2. Untuk RBAC, sesi siswa mengakses `/api/v1/admin/security-events` lewat address bar: JSON 403, tanpa SQL/stack. Kembali ke dashboard.
3. Untuk ABAC, siswa membuka pendaftaran miliknya; edit draft/correction diizinkan, aplikasi yang sudah dikirim terkunci. Bukti lintas pemilik dan edit terkunci juga ada dalam integration test; jangan mengarang tombol yang tidak ada.
4. Lengkapi biodata, pilih periode/jurusan, upload PDF/foto dummy dari `.local/demo/fixtures`, submit. Logout app → konfirmasi → tombol Logout provider; ini mengakhiri kedua sesi.
5. Login panitia SSO, Pendaftaran → detail → mulai pemeriksaan → setujui dokumen → verifikasi. Gunakan draft baru jika fixture sudah verified. Login kembali siswa untuk status terbaru. Alur PPDB lebih rinci pada `../DEMO_V1_GUIDE.md`.
6. Login admin SSO → Audit Log. Tunjukkan event login/denial/upload/submit/status dan correlation ID, bukan credential. Refresh bila baru membuat event.
7. Tunjukkan hasil `RUN_DB_TESTS=1 RUN_SECURITY_TESTS=1 npm test`, bukan raw credential. Test membuktikan ciphertext disk berbeda dari PDF dan unduhan authorized identik. Tunjukkan source envelope AES-GCM tanpa membuka key.
8. Tunjukkan ringkasan scanner dan DAST. Sebutkan scope terbatas, temuan Bandit yang ditriase dan residual risk. Pisahkan video kolaborasi yang belum dilaksanakan.

## Ulang/reset

Setup security idempotent dan tidak menghapus data. Integration tests menambah akun sintetis acak. Untuk rekaman ulang, paling mudah pakai registrasi siswa sintetis baru (login lokal) atau fixture draft yang belum dikirim.
Reset penuh hanya instance disposable: hentikan kedua server, pastikan marker `.local/demo/demo.json` milik checkout ini, lalu `python3 scripts/demo.py reset`. Script memeriksa marker workspace dan database owner sebelum menghapus database disposable. Reset mengganti akun/password; arsipkan realm.json lama secara privat, jalankan setup security untuk membuat realm/link baru, mulai ulang provider. document.key dipertahankan; key dan ciphertext lama jangan dipisahkan bila masih dibutuhkan. Jangan reset DB produksi/tim.

## Troubleshooting

| Gejala | Tindakan |
|---|---|
| Setup menolak port aktif | Hentikan backend 4000/4443 sebelum offline encryption |
| SSO 503 / connection refused | Jalankan Docker/OrbStack dan Keycloak; tunggu realm import selesai |
| SSO 401 / unlinked identity | Pastikan realm dan akun fixture berasal dari setup yang sama; jangan auto-link email |
| CA unknown / expired | Verifikasi waktu, cert dan trust CA; jangan menonaktifkan verifikasi TLS global |
| Encryption startup/decrypt failure | Pastikan key asli 32 byte mode 0600; jangan generate pengganti untuk ciphertext existing |
| Audit 503 | Periksa DB/migration/bootstrap privat; app menolak respons sukses jika audit tidak tersimpan; mutasi bisnis mungkin sudah committed, refresh sebelum retry |
| Session hilang setelah restart | Sesi memory sengaja berakhir; login ulang |
| Docker nama container dipakai | Hentikan hanya container demo `bsc-security-keycloak` sebelum mulai ulang |

Di luar scope produksi: distributed session store, KMS/rotation, immutable remote audit sink, AV/CDR, backups/restore, real IdP governance, high availability dan deployment TLS publik.
