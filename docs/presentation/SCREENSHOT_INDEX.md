# Indeks bukti presentasi

Dipilih **12 gambar unik dari 129 screenshot existing**, ditambah **1 screenshot aktual GitHub Actions** saat release. Gambar disalin tanpa pengeditan; tidak ada capture berulang untuk state/viewport yang sama. Manifest menyimpan path sumber dan SHA-256. Semua gambar terpilih diperiksa visual: screenshot aplikasi berisi data sintetis; capture GitHub berisi metadata publik repository/account dan hasil test. Tidak ada password, cookie, token, key atau dokumen siswa asli.

Jangan menganggap semua kategori keamanan dapat dibuktikan dengan gambar UI. Empat diagram merupakan dokumentasi source, bukan screenshot runtime. JSON/test/source menjadi bukti enforcement yang tidak terlihat. Satu gambar boleh dirujuk dua kategori tanpa menyalin file lagi.

| Kelompok | Bukti pilihan | Apa yang benar-benar dibuktikan | Bukti pendamping / batas |
|---|---|---|---|
| 1. Landing page | [Desktop 1440](screenshots/01-landing/public-home-1440.png) | Navigasi, hero, periode/jurusan/persyaratan dan alur aktual | Angka/tanggal adalah seed sintetis; bukan informasi resmi sekolah |
| 2. Keycloak SSO | [Form provider](screenshots/02-keycloak-sso/keycloak-login-1440.png) | Halaman login native Keycloak bertema BSC, field kosong | SSO tiga role dibuktikan `../design/oidc-browser.json`; screenshot form saja bukan bukti callback/token validation |
| 3. Portal siswa | [Ringkasan verified](screenshots/03-portal-siswa/siswa-dashboard-1440.png), [dokumen](screenshots/03-portal-siswa/siswa-dokumen-1440.png) | Lima tahap selesai dan tiga dokumen wajib disetujui pada akun sintetis | `../design/browser-flow.json` membuktikan urutan register sampai verified; bukan status mock |
| 4. Portal panitia | [Workspace](screenshots/04-portal-panitia/panitia-dashboard-1440.png), [detail pemeriksaan](screenshots/04-portal-panitia/panitia-detail-1440.png) | Daftar aktual, hasil pemeriksaan dan histori Nara Contoh | Angka berubah setelah test; maksimum ringkasan 100 tercantum pada UI |
| 5. Portal administrator | [Ringkasan admin](screenshots/05-portal-administrator/admin-dashboard-1440.png) | Navigasi dan data administrasi API sesuai role | Bukan akses DBA atau statistik keamanan palsu |
| 6. STRIDE dan DFD | [DFD dan diagram kontrol](diagrams/README.md), [STRIDE matrix](../security/STRIDE_MATRIX.md) | Aset, aktor, trust boundary, aliran data dan threat→kontrol→test | Diagram dari source; tidak dibuat seolah screenshot pengujian |
| 7. RBAC | [Halaman role salah](screenshots/07-rbac/access-denied-390.png) | Pengalaman frontend saat role tidak sesuai | Enforcement 401/403: `backend/tests/security.integration.test.ts`, policy tests dan CI database; gambar frontend sendiri tidak membuktikan backend |
| 8. ABAC | [Detail terkunci](screenshots/08-abac/siswa-detail-1440.png) | Status verified dan kontrol jurusan non-editable | Non-owner read/download dan locked write ditolak pada integration test. Helper text detail masih menyebut draft; ini keterbatasan copy, bukan policy |
| 9. OAuth 2.0 dan OIDC | Rujuk [provider yang sama](screenshots/02-keycloak-sso/keycloak-login-1440.png) + [sequence](diagrams/README.md#oauth-20-dan-oidc) | Redirect ke provider nyata; arsitektur code/PKCE/token validation | `oidc-validation.test.ts` untuk state/nonce/claims/signature; live role/logout JSON untuk provider. Tidak ada capture token/network sensitif |
| 10. Encryption dan TLS | [HTTPS JSON aktual](evidence/https-release.json), [diagram](diagrams/README.md#encryption-dan-audit-trail) | CA-verified bounded HTTPS sembilan check; desain seal/store/decrypt aktual | Crypto unit/live integration memeriksa ciphertext magic/roundtrip/tamper/AAD. Gambar upload tidak dipakai sebagai bukti AES atau key secrecy |
| 11. Audit Trail | [Jejak aktivitas](screenshots/11-audit-trail/admin-audit-log-1440.png) | Event backend aktual, waktu, role/actor, action, resource, result dan correlation; dua stream | SQL/audit tests membuktikan privilege dan fail-closed. Gambar tidak membuktikan anti-tamper terhadap DBA |
| 12. Security testing | [Actions sukses](screenshots/12-security-testing/github-actions-999e261.png), [CI metadata](evidence/ci-999e261.json), [cuplikan log](evidence/ci-999e261-extract.txt) | Tiga job sukses pada SHA `999e261`; DB job 44/44 + 84 SQL, Python 5, scanner/SCA/secrets | Unit-only 41 pass/3 skipped; DB job 44 pass/no skipped. Warning Node action dan scope scanner tetap dijelaskan. Cek tip terbaru di PR release |
| 13. Responsive design | [Mobile 390](screenshots/13-responsive/public-home-390.png), [tablet 768](screenshots/13-responsive/siswa-dashboard-768.png) | Dua susunan layout representatif dari sweep nyata | Sweep lengkap 33 routes×4 widths =132 di `../design/responsive-browser.json`; bukan sertifikasi semua perangkat/WCAG |

## Penggunaan di slide/video

Gunakan satu gambar representatif per topik. Untuk halaman panjang, zoom/scroll ketika presentasi; file asli tidak dipotong agar konteks tidak hilang. Identitas/nama dan nomor telepon yang terlihat adalah sintetis. UUID/correlation tidak memberikan otorisasi. Jangan menambahkan screenshot file akun atau raw callback OIDC untuk “melengkapi” bukti.

Gambar Actions terikat run [46880118082](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/46880118082), bukan klaim bahwa semua commit berikutnya sudah lulus. [Release status](RELEASE_STATUS.md) dan PR checks membedakan baseline teruji dengan tip dokumentasi.

Untuk kelompok 6/7/9/10, tersedia pula [empat SVG offline](diagrams/README.md#versi-svg-untuk-presentasi-offline). File tersebut adalah diagram source yang sudah dirender/diperiksa, bukan tambahan screenshot atau hasil scanner. Jumlah pilihan screenshot tetap 13.

[Manifest gambar](evidence/screenshot-manifest.json) mengikat salinan existing ke sumbernya; screenshot Actions mempunyai URL/run/SHA tersendiri pada manifest. Konsep ImageGen, baseline lama, pengulangan viewport dan screenshot error yang tidak relevan tidak dimasukkan ke pilihan final.
