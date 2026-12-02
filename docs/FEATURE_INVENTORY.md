# Feature Inventory — Demo V1

Inventaris ini disusun dari route frontend, route API, migration SQL, dan bukti runtime pada 2 Desember 2026. Status `PASS` berarti alur utama sudah dijalankan pada checkout ini; `PARTIAL` berarti kode tersedia tetapi belum merupakan cakupan produksi penuh.

| Fitur | Role | Halaman frontend | Endpoint utama | Tabel/fungsi database | Status | Bukti dan kekurangan |
|---|---|---|---|---|---|---|
| Landing page, katalog, alur, persyaratan | Publik | `/`, `/jurusan`, `/alur-pendaftaran`, `/persyaratan`, `/jadwal` | `GET /api/v1/catalog`, public routes | `majors`, `admission_periods`, `document_types`; `bsc_api.get_catalog` | PASS | Browser landing screenshot; katalog berisi 5 jurusan dan 1 periode demo. Informasi sekolah tetap diberi label prototype. |
| Registrasi, login, logout, sesi | Calon siswa; sesi staff dari bootstrap | `/register`, `/login` | `POST /api/v1/auth/register`, `/login`, `/logout`, `GET /me` | `users`, `roles`; `bsc_api.register_account`, `bsc_auth.lookup_account` | PASS | Backend 27/27 dan API flow register/login/me/logout. Staff tidak dibuat dari registrasi publik. |
| Dashboard calon siswa | Calon siswa | `/siswa/dashboard`, `/siswa/profil` | `GET /api/v1/dashboard/siswa`, `/auth/me` | `applicant_profiles`, `applications`, katalog | PASS | Screenshot dashboard siswa; ownership diterapkan dari sesi. |
| Biodata dan draft | Calon siswa | `/siswa/biodata` | `GET/PUT /api/v1/siswa/profil` | `applicant_profiles`; `bsc_api.get_my_profile/save_profile` | PASS | API menyimpan profil sintetis dan menolak payload invalid melalui Zod. |
| Pendaftaran dan pilihan jurusan | Calon siswa | `/siswa/pendaftaran`, `/siswa/pendaftaran/:id` | `GET /api/v1/pendaftaran/me`, `POST /api/v1/pendaftaran`, `PATCH /:id` | `applications`, `majors`, `admission_periods`; `create_application/change_major` | PASS | API membuat draft dari katalog; constraint mencegah duplikasi periode. |
| Upload dokumen privat | Calon siswa; panitia/admin membaca sesuai otorisasi | `/siswa/dokumen` | `GET /dokumen/types`, `POST /dokumen`, `GET /dokumen/pendaftaran/:id`, `GET /dokumen/:id/download` | `application_documents`, `document_types`; `put_document/get_document` | PASS untuk demo / PARTIAL produksi | API mengunggah PDF/PNG, menolak signature palsu, menyimpan file 0600 di luar public. Belum ada antivirus/CDR, kuota disk, atau cleanup orphan transaksional. |
| Submit, status, histori | Calon siswa | `/siswa/status` | `POST /pendaftaran/:id/submit`, `GET /pendaftaran/:id` | `applications`, `application_status_history`; `change_application_status/get_application` | PASS | API flow submitted → under_review → verified; screenshot status correction. |
| Review dan verifikasi | Panitia/admin | `/panitia/dashboard`, `/panitia/pendaftaran`, `/panitia/pendaftaran/:id`, `/panitia/verifikasi` | `GET /dashboard/panitia`, `GET /pendaftaran`, `/verifikasi/pendaftaran/:id`, `POST /verifikasi/dokumen/:id`, `POST /pendaftaran/:id/status` | `verification_records`, `application_status_history`; `verify_document/change_application_status` | PASS | API flow menyetujui tiga dokumen dan mengubah status siswa menjadi verified; screenshot dashboard panitia. |
| Ringkasan admin | Admin | `/admin/dashboard`, `/admin/pendaftaran`, `/admin/jurusan`, `/admin/periode` | `GET /dashboard/admin`, admin routes | `users`, `applications`, `majors`, `admission_periods`, `audit_logs` | PASS untuk ringkasan / PARTIAL pengelolaan | Admin API 200 dengan counts; anonim 401. CRUD admin lebih luas dari cakupan video dan belum direhearsal seluruhnya. |
| Hasil seleksi | Admin/panitia/siswa | `/admin/hasil-seleksi`, `/siswa/hasil` | selection routes | `selection_results`; `save_selection_result/publish_selection_result` | PARTIAL | Route dan SQL tersedia, tetapi keputusan seleksi bukan alur inti Demo V1 dan belum diuji E2E. |
| Pengumuman publik/admin | Publik/admin | `/pengumuman`, `/admin/pengumuman` | public/admin announcement routes | `school_announcements` | PARTIAL | Migration 003 dan route tersedia; belum masuk skenario video inti. |
| Audit log dan laporan | Admin/panitia | `/admin/audit-log`, `/panitia/laporan` | admin/dashboard routes | `audit_logs` dan fungsi list | PARTIAL | Halaman dan fungsi tersedia; belum ada uji beban, export, atau verifikasi tampilan penuh. |

## Klasifikasi data

- **Nyata terintegrasi:** catalog PostgreSQL, autentikasi Argon2id, profil, aplikasi, dokumen lokal privat, histori status, verifikasi, dashboard role.
- **Sintetis demo:** seluruh akun `.local/demo/accounts.json`, periode DEMO UTS, tiga aplikasi contoh, dan fixtures PDF/PNG.
- **Bukan mock UI:** status dan counts pada screenshot berasal dari API/database demo yang sedang berjalan.
- **Di luar V1:** OTP/email, pembayaran, OCR/AI, Dapodik, antivirus/CDR, deployment produksi, seleksi otomatis, backup/restore, dan multi-school.
