# Dokumentasi API — BSC Admissions

## Tambahan security sprint

Mode HTTPS lokal memakai base `https://localhost:4443/api/v1`, built frontend pada origin yang sama.

| Endpoint | Akses / kontrak |
|---|---|
| GET `/auth/oidc/config` | Publik, `{data:{enabled:boolean}}` |
| GET `/auth/oidc/login` | Publik, redirect provider; PKCE/state/nonce dan cookie flow Secure HttpOnly |
| GET `/auth/oidc/callback` | Callback provider, transaction sekali pakai, validasi standar; sukses set session lalu redirect dashboard; gagal 401 aman |
| POST `/auth/logout` | Sesi valid; menghapus sesi lokal; `{data:{logout:true,redirect?:string}}` untuk end-session provider |
| GET `/admin/security-events?limit=20&offset=0` | Admin saja, limit 1–100, offset 0–100000; `{data:{logs:[...],total:number}}` |

Role provider tidak menjadi otoritas bisnis. Identity link issuer+subject diprovisikan DBA. Endpoint lama tetap berlaku; private download mendekripsi envelope setelah authorization dan mengirim attachment. `X-Request-Id` dipakai sebagai correlation ID API; supplementary audit failure mengembalikan 503 (mutasi bisnis mungkin sudah committed). Lihat [master guide](../security/UTS2_SECURITY_MASTER_GUIDE.md).

## Kontrak Demo V1

Base URL: `http://localhost:4000/api/v1`. Semua respons berbentuk `{"data": ...}` atau
`{"error": {"code": "...", "message": "...", "requestId": "..."}}`.

Autentikasi memakai cookie sesi `bsc_session` (HttpOnly, SameSite=Lax).
Endpoint mutasi memerlukan header `Origin`/`Referer` yang sesuai (CSRF guard).

## Publik

| Method | Path | Fungsi |
|---|---|---|
| GET | `/catalog` | Katalog publik: jurusan aktif, periode aktif, jenis dokumen |
| GET | `/pengumuman/public` | Pengumuman yang dipublikasikan |

## Autentikasi

| Method | Path | Keterangan |
|---|---|---|
| POST | `/auth/register` | `{email, password}` → akun calon siswa + cookie sesi |
| POST | `/auth/login` | `{email, password}` → cookie sesi |
| POST | `/auth/logout` | Hapus sesi |
| GET | `/auth/me` | Info akun sesi |
| POST | `/auth/change-password` | `{currentPassword, newPassword}` — ganti kata sandi; semua sesi pengguna dihapus (perlu masuk ulang) |

## Calon Siswa

| Method | Path | Keterangan |
|---|---|---|
| GET | `/siswa/profil` | Profil milik sendiri |
| PUT | `/siswa/profil` | Simpan/upsert biodata (7 field) |
| GET | `/pendaftaran/me` | Daftar pendaftaran milik sendiri |
| POST | `/pendaftaran` | `{periodId, majorId}` → buat draft |
| GET | `/pendaftaran/:id` | Detail (ownership dicek server) |
| PATCH | `/pendaftaran/:id` | `{majorId}` ganti jurusan (draft/perbaikan) |
| POST | `/pendaftaran/:id/submit` | Kirim pendaftaran |
| POST | `/pendaftaran/:id/withdraw` | Tarik pendaftaran |
| POST | `/dokumen` | Multipart `applicationId, documentTypeId, file` |
| GET | `/dokumen/types` | Jenis dokumen aktif |
| GET | `/dokumen/pendaftaran/:id` | Metadata dokumen |
| GET | `/dokumen/:id/download` | Unduh privat (berotorisasi) |
| GET | `/hasil-seleksi/me` | Hasil seleksi yang telah dipublikasikan |

## Panitia / Admin

| Method | Path | Keterangan |
|---|---|---|
| GET | `/pendaftaran?q=&status=&limit=&offset=` | Antrean + pencarian pendaftar; `total` akurat dari `count_applicants` |
| GET | `/pendaftaran/:id` | Detail aplikasi |
| POST | `/pendaftaran/:id/status` | `{status, note?}` transisi status |
| POST | `/verifikasi/dokumen/:id` | `{status, note?}` verifikasi dokumen |
| GET | `/verifikasi/pendaftaran/:id` | Detail + verifikasi |
| GET | `/dashboard/panitia` | Statistik panitia |

## Admin

| Method | Path | Keterangan |
|---|---|---|
| GET | `/dashboard/admin` | Statistik admin |
| GET/POST/PATCH | `/admin/periode`, `/admin/periode/:id` | CRUD periode |
| GET/POST/PATCH | `/admin/jurusan`, `/admin/jurusan/:id` | CRUD jurusan |
| GET/POST/PATCH | `/admin/petugas`, `/admin/petugas/:id` | Kelola akun panitia/admin |
| GET | `/admin/pendaftar?q=` | Pencarian pendaftar (admin) |
| GET | `/admin/audit-log` | Audit log (admin) |
| GET/POST/PATCH/DELETE | `/admin/pengumuman`, `/admin/pengumuman/:id` | Pengumuman |
| POST/PATCH | `/hasil-seleksi`, `/hasil-seleksi/:applicationId` | Simpan hasil |
| POST | `/hasil-seleksi/:applicationId/publish` | Publikasikan hasil |

## Pemetaan error

| Kondisi | HTTP |
|---|---|
| Validasi input gagal (Zod / SQLSTATE 23514/22P02/dll.) | 400 |
| Belum login / sesi kedaluwarsa | 401 |
| Role/ownership tidak diizinkan (42501) | 403 |
| Konflik data unik (23505) | 409 |
| Error internal (tidak membocorkan detail) | 500 |

## Pembaruan Demo V1 — 12 November 2026

Registrasi `POST /auth/register` kini menghasilkan `{data:{id,registered:true}}` tanpa cookie sesi; login terpisah wajib dilakukan. Endpoint lain memakai cookie setelah login. Request terlindungi memeriksa status akun/role/password_changed_at terkini. Upload mengembalikan ID saja, bukan storageKey; UPLOAD_DIR relatif terhadap working directory backend (atau absolut), bukan direktori source/dist. Format upload diparse sebagai PDF/PNG/JPEG selain pemeriksaan ekstensi/MIME/signature. Kesalahan multipart menghasilkan 400. Default demo maksimal 5 MiB, mengikuti batas per jenis pada database.
