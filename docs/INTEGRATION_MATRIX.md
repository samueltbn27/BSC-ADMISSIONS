# Matriks Integrasi Frontend — Backend — Database

| Alur | Frontend | Backend API/guard | Database | Bukti 2 Des 2026 |
|---|---|---|---|---|
| Landing → katalog | React public pages dan query catalog | `GET /api/v1/catalog`; tanpa login | `bsc_api.get_catalog` membaca majors, periods, document_types | Browser landing snapshot/screenshot; response catalog berisi 5 jurusan |
| Register → login | `auth/register.tsx`, `auth/login.tsx` | `/auth/register`, `/auth/login`, session cookie HttpOnly; rate limit | `bsc_api.register_account`, `bsc_auth.lookup_account`, `users/roles` | API register 201, login 200, `/me` 200 |
| Profil siswa | `siswa/biodata.tsx`, dashboard | `/siswa/profil` + applicant role + Zod | `save_profile`, `get_my_profile`, `applicant_profiles` | API PUT 200; dashboard browser menampilkan biodata Lengkap |
| Draft aplikasi/jurusan | `siswa/pendaftaran.tsx` | `/pendaftaran`, applicant role, parameterized calls | `create_application`, `change_major`, unique applicant-period | API POST 201; duplicate constraint diuji oleh DB suite |
| Upload → metadata | `siswa/dokumen.tsx` | multer memory, signature/MIME/ext/size validation, ownership | `put_document`, `application_documents`, document type policy | 3 upload valid 201; fake PDF 400 |
| Submit → histori | `siswa/pendaftaran.tsx`, `siswa/status.tsx` | `/pendaftaran/:id/submit`, applicant ownership | `change_application_status`, `application_status_history` | API submitted 200 dan status siswa terbaca |
| Panitia list/detail | `panitia/dashboard.tsx`, `pendaftaran.tsx`, `detail.tsx` | `/dashboard/panitia`, `/pendaftaran`, `/verifikasi/pendaftaran/:id`; committee/admin guard | `list_applicants`, `get_application`, verification tables | API dashboard 200, applicant role 403; screenshot panitia |
| Verifikasi dokumen/status | `panitia/verifikasi.tsx`, detail | `/verifikasi/dokumen/:id`, `/pendaftaran/:id/status`; transition guard | `verify_document`, `change_application_status`, audit/history | 3 dokumen approved; under_review → verified; siswa final status verified |
| Admin overview | `admin/dashboard.tsx`, admin catalog pages | `/dashboard/admin`; admin guard | `list_users`, `list_applicants`, `list_periods`, `list_announcements` | Admin 200; anonim 401; counts 8 applicants/10 users pada demo disposable |

## Security boundary

Browser tidak pernah terhubung langsung ke PostgreSQL. Aktor database selalu berasal dari session backend, query memakai parameter binding/SQL function, dan route memakai role plus ownership checks. Screenshot dan test artifacts tidak memuat password; password demo hanya ada pada file lokal mode 0600.
