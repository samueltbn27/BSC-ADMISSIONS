# Panduan presentasi final UTS 2 — BSC Admissions

Versi finalisasi 3 Desember 2026; implementasi/regresi yang dirujuk dijalankan 2 Desember. Panduan ini menjelaskan implementasi yang benar-benar tersedia pada React/Vite, Express/TypeScript, PostgreSQL 18, Keycloak 26.4.7 dan Python tooling. Ini aplikasi akademik lokal dengan data sintetis, bukan layanan resmi sekolah atau sistem production-ready. Soal yang diperiksa dan batas versi file tercatat pada [matriks tugas](UTS_REQUIREMENTS_MATRIX.md).

Gunakan [quickstart](QUICKSTART.md) untuk startup dan akun privat, [indeks bukti](SCREENSHOT_INDEX.md) untuk gambar, serta [release status](RELEASE_STATUS.md) untuk SHA/PR/CI yang benar-benar diperiksa. Jangan menyamakan screenshot, diagram, unit test, run lokal, CI dan kegiatan mitra sebagai jenis bukti yang sama.

Untuk layar presentasi tanpa renderer Mermaid online, buka versi SVG lokal: [DFD](diagrams/dfd.svg), [RBAC/ABAC](diagrams/rbac-abac.svg), [OAuth/OIDC](diagrams/oidc.svg), [Encryption/Audit](diagrams/encryption-audit.svg). Kontennya mengikuti mekanisme yang dijelaskan di bawah dan tidak berisi data rahasia.

## Pembukaan dan seluruh aktor

Narasi: “BSC Admissions menghubungkan pendaftaran siswa sampai pemeriksaan panitia. Kami menerapkan empat elemen keamanan di sepanjang alur tersebut. Role dan pemilik data diperiksa backend dan database; tampilan membantu pengguna memahami tindakan yang boleh dilakukan.”

| Aktor | Tanggung jawab nyata | Hak dan batas |
|---|---|---|
| Pengunjung | Melihat informasi, katalog, daftar/login | Tidak membaca resource siswa atau dashboard protected |
| Siswa (`applicant`) | Profil, pilih jurusan, upload, kirim, pantau status | Hanya miliknya; write sesuai lifecycle; tidak dapat registrasi role petugas |
| Panitia (`committee`) | Daftar/detail pendaftar, dokumen dan verifikasi | Transisi dan review sesuai policy/fungsi SQL; tidak membaca audit admin |
| Administrator (`admin`) | Ringkasan/config existing, petugas dan jejak aktivitas | Hak backend khusus; bukan otomatis PostgreSQL superuser atau admin Keycloak |
| DBA/maintainer | Migration/privilege, linking identitas, private keys/config | Tooling terpisah; bukan role yang dapat didaftarkan dari browser |
| CI | Build/test/scanner dengan database service sementara | Tidak menggunakan database demo host atau secret produksinya |
| Keycloak | Identity provider | Membuktikan issuer/subject; claim role/email tidak menaikkan hak aplikasi |
| Tim mitra dan dosen | Assessment terotorisasi, pendampingan, review bukti | PENDING EXTERNAL EXECUTION; tidak menjadi akun sistem secara otomatis |

## 1. Threat Modeling dengan STRIDE

### Definisi, tujuan dan masalah

Threat modeling memetakan apa yang dilindungi, siapa yang mengakses, aliran data dan batas kepercayaan sebelum menentukan kontrol. STRIDE mengelompokkan ancaman menjadi Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service dan Elevation of Privilege. Tujuannya agar kontrol dapat dijelaskan melalui risiko konkret, bukan sekadar daftar istilah.

Masalah BSC yang dianalisis meliputi callback/login palsu, siswa membuka berkas siswa lain, modifikasi setelah kirim, dokumen ditukar/diubah, penyangkalan keputusan, kebocoran log, flood dan manipulasi role. Aset: akun/hash/sesi, profil, aplikasi, dokumen, keputusan, audit, serta key TLS/AES.

### Arsitektur dan trust boundary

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

Koneksi browser tidak dipercaya hanya karena UI menyembunyikan menu. Backend mengambil aktor dari sesi yang diverifikasi, sedangkan SQL memeriksa kewenangan dan transaksi bisnis. Pemilik host/DBA masih berada pada trust boundary berprivilege; diagram tidak menyatakan mereka tidak bisa mengakses data.

### Mekanisme dan source

| Kategori / contoh BSC | Kontrol yang benar-benar ada | File / bukti |
|---|---|---|
| S: identitas/callback palsu | PKCE, state, nonce, signature/claim validation, cookie secure | `backend/src/modules/auth/oidc.routes.ts`, `oidc-validation.test.ts` |
| T: dokumen ditukar/diubah; write lintas owner/state | AES-GCM + AAD storage key; policy dan SQL | `security/encryption.ts`, `security/policy.ts`, migration 002/004 |
| R: menyangkal login/submit/verifikasi | Audit bisnis SQL dan security events berkorelasi | `security/audit.ts`, migration 004, `audit.test.ts` |
| I: download/log bocor | Private storage, auth/ownership, TLS, metadata allowlist | `documents.routes.ts`, `audit.ts`, `db/pool.ts` |
| D: flood login/upload/callback | Rate/body/multipart limits, cap/TTL pending OIDC | `app.ts`, auth/documents/OIDC routes |
| E: siswa mengirim role admin / runtime mengubah audit | Registrasi applicant-only, role DB, capability SQL, append-only event | auth service, `middlewares/auth.ts`, `database/bootstrap/privileges.sql` |

Path singkat `security/` di tabel berarti `backend/src/security/`; nama test berarti `backend/tests/`. Model lengkap: [Threat Model](../security/THREAT_MODEL.md), [STRIDE Matrix](../security/STRIDE_MATRIX.md), [Risk Register](../security/RISK_REGISTER.md).

### Langkah demonstrasi

1. Buka landing sebagai pengunjung. Jelaskan bahwa informasi katalog boleh publik, profil/dokumen tidak.
2. Tampilkan DFD di atas. Ikuti satu aliran browser → session/policy → fungsi SQL → data/storage.
3. Pilih ancaman T-T02: siswa mencoba resource milik siswa lain. Tunjukkan owner dari database dan identitas dari sesi, bukan `userId` dari body.
4. Buka `policy.ts` dan assertion non-owner pada `policy.test.ts`; lalu bukti integrasi lintas pemilik 403 pada job database CI.
5. Hubungkan ke risk register: likelihood×impact awal, mitigasi aktual, residual setelah mitigasi. Contoh key compromise dan malware upload masih OPEN.
6. Pilih ancaman berbeda, misalnya callback palsu, dan tunjukkan kontrol serta negative test yang berbeda; jangan menyimpulkan semua ancaman ditangani oleh satu middleware.

**Expected result:** presenter dapat menelusuri ancaman → aset/aktor/batas trust → kontrol → source/test → risiko tersisa. **Bukti aktual:** dokumen model, sembilan threat, unit/integrasi/SQL, hasil run pada release status. Tidak ada klaim model telah disetujui independen atau assessment mitra selesai.

**Keterbatasan:** model mengikuti arsitektur lokal saat ini; distributed DoS, kompromi host/DBA, KMS, backup, antivirus/CDR dan deployment produksi memerlukan kontrol/assessment lanjutan. Rate limit sederhana bukan bukti ketahanan load.

Narasi transisi: “Setelah ancaman dipetakan, kami menerjemahkan ancaman akses tidak sah menjadi aturan role, pemilik dan status.”

## 2. RBAC dan ABAC

### Definisi, tujuan dan masalah

RBAC memberikan izin berdasarkan role, misalnya hanya admin yang dapat membaca jejak keamanan. ABAC menambahkan atribut subject/resource, misalnya siswa hanya mengunggah pada aplikasi miliknya yang berstatus `draft` atau `correction_requested`. Keduanya mencegah akses lintas role, IDOR lintas pemilik dan perubahan data setelah terkunci.

### Arsitektur dan mekanisme

```mermaid
flowchart LR
  R[Request + opaque session cookie] --> A[requireAuth: session dan akun DB aktif]
  A --> G[requireRole bila route memerlukannya]
  G --> Q[Ambil owner/status dari SQL]
  Q --> P[Policy default deny untuk action terkait]
  P --> F[Fungsi SQL memeriksa lagi dan bertransaksi]
  F --> O[Data sah atau error aman]
```

Diagram adalah pola kontrol gabungan. Tidak semua route memanggil `enforce()` langsung: read detail/download juga mengandalkan fungsi SQL berotorisasi. SQL tetap authoritative dan mengulang ownership/lifecycle saat mutasi; pemeriksaan frontend tidak menggantikannya.

1. `requireAuth` membaca opaque cookie lalu memeriksa kembali account UUID, status aktif, role dan `password_changed_at` melalui authenticator pool. Sesi stale/revoked ditolak.
2. `requireRole` membatasi kelompok role di backend.
3. `resource_attributes` menyediakan owner/status dari DB. Browser tidak boleh memilih actor atau mengaku pemilik melalui body.
4. `permits/enforce` default deny untuk action/resource/role/owner/state yang tidak sah. Upload/edit applicant hanya own draft/correction; verifikasi dokumen petugas hanya under_review.
5. SQL memeriksa ulang aturan dan transisi secara atomik. Katalog/periode/hasil publikasi mengikuti atribut SQL existing; tidak ada assignment panitia fiktif.
6. Audit mencatat denial/mutasi sesuai cakupan writer; error tidak mengirim SQL/stack kepada pengguna.

Source: [auth middleware](../../backend/src/middlewares/auth.ts), [policy](../../backend/src/security/policy.ts), application/document/verification routes, migrations 002/004, [policy tests](../../backend/tests/policy.test.ts), [vertical integration](../../backend/tests/security.integration.test.ts).

| Operasi | Pengunjung | Siswa | Panitia | Admin |
|---|---|---|---|---|
| Katalog | Boleh | Boleh | Boleh | Boleh |
| Profil siswa | Ditolak | Own + aturan lifecycle SQL | Ditolak | Ditolak |
| Detail/download aplikasi | Ditolak | Own | Sesuai fungsi SQL | Sesuai fungsi SQL |
| Ubah jurusan/upload | Ditolak | Own draft/correction | Ditolak | Ditolak |
| Verifikasi dokumen | Ditolak | Ditolak | Under_review | Under_review |
| Security events/admin config | Ditolak | Ditolak | Ditolak | Boleh sesuai kontrak |

### Langkah demonstrasi RBAC

1. Login sebagai siswa fixture. Dashboard siswa muncul, menu admin tidak ditampilkan.
2. Buka langsung `https://localhost:4443/api/v1/admin/security-events`. **Expected: HTTP 403**, bukan data audit. Ini bukti backend, berbeda dari screenshot halaman “akses ditolak” frontend.
3. Logout, selesaikan konfirmasi provider bila SSO, login panitia; endpoint audit tetap 403.
4. Login admin dan buka **Jejak aktivitas**. **Expected: API 200 dan tabel data aktual**. Cocokkan denial dengan waktu/action/result/correlation yang tersedia.
5. Tanpa sesi, endpoint protected menghasilkan 401. Jangan menguji dengan menghapus cache seluruh browser atau membagikan cookie.

### Langkah demonstrasi ABAC

1. Pilih dua akun siswa sintetis berbeda melalui file akun privat, di luar frame. Tentukan aplikasi A/B yang sudah ada; jangan menggunakan data nyata.
2. Sebagai pemilik A, buka detail aplikasinya: **expected 200**. Saat membuka ID aplikasi B melalui API detail, **expected 403**. Bukti awal scenario ini sudah dijalankan di `security.integration.test.ts`; tidak perlu menebak ID.
3. Pada draft/correction milik sendiri, tampilkan pemilihan jurusan/upload yang diizinkan. Gunakan draft belum dipakai atau registrasi siswa sintetis baru.
4. Lengkapi tiga dokumen wajib lalu **Kirim Pendaftaran** dan konfirmasi. **Expected: submitted, write UI terkunci**.
5. Tunjukkan assertion backend PATCH sesudah submit → 403 pada integrasi CI. Lock UI saja tidak dianggap pembuktian backend.
6. Sebagai panitia, **Mulai Periksa** → under_review → setujui dokumen → **Setujui & Verifikasi**. **Expected: siswa membaca verified**. Review tidak boleh dilakukan dari status sembarang.

**Bukti aktual:** all-role policy unit, live integration lintas owner/state, 84 SQL assertions privilege/integrity, browser business flow dan screenshot terpilih. **Keterbatasan:** tidak ada atribut penugasan panitia atau isolasi tenant karena schema tidak memilikinya; admin aplikasi tidak menyamai DBA. Uji yang dirujuk terbatas pada skenario terdokumentasi, bukan seluruh kombinasi privilege.

Narasi: “Role menentukan kelompok kewenangan; atribut menentukan apakah operasi terhadap objek tertentu boleh dilakukan sekarang. Backend dan SQL tetap memutuskan, meskipun URL dipanggil langsung.”

## 3. OAuth 2.0 dan OpenID Connect

### Definisi, tujuan dan masalah

OAuth 2.0 menyediakan alur authorization code/token exchange. OIDC menambahkan identitas melalui scope `openid` dan ID token yang ditandatangani. BSC memakai Keycloak sebagai provider nyata; ini bukan form React yang berpura-pura SSO. Tujuannya adalah login terpusat dengan perlindungan code interception, login CSRF/callback palsu, replay, token salah issuer/audience atau identitas yang belum ditautkan.

### Arsitektur dan source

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

Source utama: [oidc.routes.ts](../../backend/src/modules/auth/oidc.routes.ts), [session store](../../backend/src/session/store.ts), [auth routes](../../backend/src/modules/auth/auth.routes.ts), migration 004, [provider launcher](../../scripts/security_demo.py), theme `keycloak/themes/bsc/login/`, [protocol tests](../../backend/tests/oidc-validation.test.ts).

### Mekanisme yang harus dijelaskan

- Client `bsc-admissions` memakai code flow dan PKCE S256. Implicit/direct password grants dimatikan pada konfigurasi realm demo; tidak ada client secret permanen dalam source.
- Backend menyimpan transaksi sementara dengan state, nonce, verifier dan binding cookie Secure/HttpOnly/SameSite=Lax, TTL lima menit, cap 1000. Callback mengonsumsi flow sekali.
- `openid-client` memvalidasi state/nonce dan token claims. `enableNonRepudiationChecks` memverifikasi signature ID token terhadap JWKS. Issuer/audience/expiry/signature yang salah ditolak pada protocol tests.
- Linking memakai issuer+subject yang diprovision DBA. Email/role claim provider tidak membuat akun staff atau menaikkan privilege.
- Token tidak dikirim ke React/localStorage; browser mendapat sesi opaque. Protected API selanjutnya memeriksa akun/role DB, bukan menerima bearer JWT sebagai pengganti kebijakan existing.
- Logout menghapus sesi aplikasi; sesi OIDC diarahkan ke end-session provider yang dapat meminta konfirmasi. Jangan menganggap logout aplikasi otomatis bukti sesi provider sudah berakhir.

### Langkah demonstrasi

1. Pastikan provider dan backend aktif dengan CA lokal existing. Jangan regenerasi realm, subject atau sertifikat.
2. Buka `/login` → **Masuk dengan SSO Sekolah**. Tunjukkan nama/host provider dan branding BSC. Jangan membuka query callback/token/network response selama rekaman.
3. Masukkan credential fixture siswa secara privat, di luar frame. **Expected: portal siswa dan role DB yang benar**.
4. **Keluar dari akun** → konfirmasi aplikasi → konfirmasi Keluar pada Keycloak. **Expected: API `/auth/me` tanpa sesi menjadi 401 dan login berikutnya memerlukan provider sesuai sesi browser**.
5. Ulangi dengan fixture panitia dan admin. **Expected: dashboard sesuai role**, bukan semua akun menjadi admin karena claim provider.
6. Tunjukkan hasil `oidc-validation.test.ts`: satu token benar dan kasus issuer/audience/expiry/nonce/state/signature salah. Jelaskan bahwa fixture protokol berbeda dari bukti provider browser live.
7. Callback tanpa transaksi sah ditolak 401 pada bounded HTTPS smoke. Jangan menyalin code/state/nonce atau cookie dari sesi orang lain untuk presentasi.

**Bukti aktual:** `../design/oidc-browser.json`, committee login dalam `browser-flow.json`, screenshot Keycloak dan dashboard tiga role, protocol test serta job CI. **Keterbatasan:** belum ada MFA, back-channel logout, refresh-token persistence atau distributed session/pending store. Registrasi siswa publik tetap lokal; akun baru belum otomatis mempunyai link Keycloak. Demo provider memakai H2/development mode dan bukan kesiapan produksi.

Narasi: “OIDC membuktikan siapa pengguna melalui provider. Hak terhadap data tetap ditentukan oleh role, pemilik dan status di database aplikasi.”

## 4. Encryption dan Audit Trail

### Definisi, tujuan dan masalah

Enkripsi menjaga kerahasiaan data dengan key; autentikasi ciphertext juga mendeteksi perubahan. Audit trail mencatat tindakan dan hasil agar kejadian dapat ditelusuri. Tujuan BSC: berkas privat tidak tersimpan plaintext pada mode security, lalu lintas dilindungi TLS, serta login/denial/mutasi dan keputusan bisnis dapat ditinjau tanpa mencatat secret.

Password memakai **hash Argon2id**, bukan enkripsi yang dapat dibalik. AES-GCM berlaku pada file dokumen ketika `DOCUMENT_KEY_FILE` security mode dikonfigurasi. Kolom PII dan backup tidak diklaim terenkripsi per kolom. Mode Demo V1 lama tanpa key mempunyai perilaku berbeda; presentasi ini memakai konfigurasi security existing.

### Arsitektur dan mekanisme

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

Source: [encryption.ts](../../backend/src/security/encryption.ts), [storage.ts](../../backend/src/security/storage.ts), [documents.routes.ts](../../backend/src/modules/documents/documents.routes.ts), [audit.ts](../../backend/src/security/audit.ts), [PG pool](../../backend/src/db/pool.ts), HTTPS server, migration 004, [audit viewer](../../frontend/src/pages/admin/audit-log.tsx), encryption/audit/vertical tests.

1. Upload memeriksa autentikasi dan owner/lifecycle sebelum decoding/writing, lalu validasi konten PDF/JPEG/PNG, ekstensi, MIME dan ukuran sesuai jenis dokumen DB.
2. Key AES 32 byte berada di luar upload/public directory dengan izin owner-only. Loader menolak symlink, owner/permission yang salah dan ukuran key salah. Key tidak ditampilkan/dikirim ke frontend.
3. Envelope: `BSCENC01` + nonce acak 12 byte + authentication tag 16 byte + ciphertext. AAD adalah storage key unik; penukaran konteks objek ditolak.
4. Download memeriksa sesi/SQL ownership sebelum membaca dan mendekripsi. Respons attachment memakai MIME allowlist dan no-store; plaintext tidak ditulis ke public folder.
5. Browser↔backend, backend↔provider dan backend TCP↔PostgreSQL memakai TLS dalam konfigurasi demo security. CLI memverifikasi CA; browser exception saat automation bukan bukti trust sertifikat.
6. Audit bisnis existing berada pada transaksi SQL. Security event tambahan berisi waktu, actor/role, action, resource, result, correlation UUID dan metadata status yang dibatasi.
7. Writer tidak mencatat body/query/password/cookie/token/nama file/isi berkas/catatan bebas. Failed login dapat memiliki actor null; jangan menuntut identitas sebelum terverifikasi.
8. Runtime mendapat execute functions, bukan akses tabel langsung. Trigger menolak UPDATE/DELETE/TRUNCATE event. Admin aplikasi dapat membaca; DBA berprivilege tetap dapat melakukan DDL.
9. Jika penulisan security event gagal, respons JSON menjadi 503 dan sesi request dicabut. Ini **tidak** me-rollback mutasi bisnis yang sudah committed; audit bisnis SQL dan event tambahan bukan satu distributed transaction. Successful GET/download belum diaudit komprehensif oleh writer ini.

### Langkah demonstrasi encryption/TLS

1. Sebagai siswa, upload file dummy pada draft yang diizinkan; tampilkan status upload aktual. Jangan menggunakan berkas keluarga/siswa asli.
2. Download berkas tersebut melalui tombol sah. **Expected: bytes asli dapat dibuka hanya oleh role berwenang**.
3. Tampilkan assertion integrasi yang memeriksa magic `BSCENC01`, tidak adanya header `%PDF-` di disk, download byte-identik dan cross-owner 403. Jangan membuka key, `.env`, realm atau directory privat dalam rekaman.
4. Tunjukkan test nonce acak, wrong key/AAD/tag/ciphertext dan penolakan key config. **Expected: roundtrip sukses; tamper/context/key salah gagal**. Jangan merusak ciphertext live untuk menunjukkan efek; unit test sudah menyediakan fixture terisolasi.
5. Jalankan smoke terbatas bila dibutuhkan: `python3 scripts/security_baseline.py --base https://localhost:4443 --ca .local/security/ca.pem`. **Expected: 9 PASS dan `tls_certificate_verified: true`**. Perintah menolak target non-local HTTPS dan tidak mengikuti redirect.
6. Jelaskan keterbatasan: FileVault host yang pernah diamati aktif tidak membuktikan remote disk/backup terenkripsi; kolom profil plaintext tetap membutuhkan kontrol akses dan hardening deployment.

### Langkah demonstrasi audit

1. Sebagai siswa, lakukan satu denial aman ke endpoint audit admin (403), atau kirim pendaftaran sintetis.
2. Logout dan SSO admin → **Jejak aktivitas**. Refresh tabel.
3. Temukan event sesuai waktu/action/result; tunjukkan actor/role, resource dan correlation. Nilai tabel harus aktual dan bisa bertambah karena test; jangan menyebut angka sebagai statistik resmi sekolah.
4. Tunjukkan audit bisnis dan security events mempunyai paginasi sendiri; keduanya sumber nyata, bukan satu tabel mock.
5. Buka assertion SQL/integrasi yang menolak runtime menghapus event serta test audit gagal → 503/revoke. Jangan mencoba DELETE atau mematikan database live saat presentasi.

**Bukti aktual:** encrypted live upload/download pada integrasi 44-test; crypto/audit unit; SQL privilege/immutability dalam 84 assertions; bounded HTTPS JSON; screenshot audit admin; Actions tiga job. **Keterbatasan:** KMS/key rotation/restore, antivirus/CDR, orphan cleanup saat crash, audit export independen/retention/alerting, audit seluruh read dan deployment security belum lengkap. Kehilangan key dapat membuat ciphertext tidak dapat dipulihkan.

Narasi: “Enkripsi melindungi berkas dan jalur komunikasi; audit membantu menelusuri tindakan. Keduanya punya batas: pemilik key/DBA tetap dipercaya, dan audit harus dikirim ke penyimpanan independen untuk perlindungan produksi yang lebih kuat.”

## Sub-CPMK 4/5, quality gate dan penutupan

Tampilkan backlog/RTM dan Git diff/PR untuk configuration management. Jelaskan secure coding Python pada launcher/migration/DAST meskipun backend existing memakai TypeScript. Tunjukkan private file guard tanpa nilainya, lockfile/npm ci, serta pipeline tiga job. Job unit sengaja melewati integrasi opt-in; **job database mengaktifkan `RUN_DB_TESTS=1 RUN_SECURITY_TESTS=1`**, sehingga status full integration tidak ditarik dari unit-only job.

Lokal: 44 backend, 84 SQL, 5 Python, 9 HTTPS; browser actual register → profile → PPLG → tiga dokumen → submit → committee OIDC → approve → verified. Responsive 132 route/width checks, 17 targeted interaction checks, 541 contrast samples. Ini bukan sertifikasi WCAG penuh atau suite E2E browser dalam CI. Hasil remote terbaru dan tautannya ada pada release status; jangan mengganti log lama dengan angka baru yang belum dijalankan.

SAST custom dan high-only Bandit gate, SCA dan secret scan mempunyai scope yang dijelaskan pada QA report. Bandit masih 29 low/14 medium yang ditriase. Tunjukkan satu remediation lokal nyata: logout SSO atau sertifikat AKI → patch → retest → residual risk. Code review implementer sudah ada, tetapi approval independen tetap menunggu reviewer PR.

Penutup: “Empat elemen inti diimplementasikan dan diuji pada aplikasi lokal. Bukti teknis, CI dan risiko tersisa disertakan. Kegiatan mitra Blue/Red serta video aktual tetap pending sampai benar-benar dilaksanakan dengan izin dan pendampingan; kami tidak menggantinya dengan hasil simulasi.”

Untuk kegiatan berikutnya gunakan [paket kolaborasi](EXTERNAL_COLLABORATION.md). Jangan menguji sistem kelompok lain dari panduan ini tanpa scope tertulis. Setelah sesi dan rekaman nyata tersedia, tambahkan tanggal, peserta, izin, finding/retest dan video sesuai bukti; jangan mengubah status pending hanya karena naskah sudah siap.
