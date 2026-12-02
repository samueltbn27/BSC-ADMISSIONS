# RBAC dan ABAC
Subject: UUID user, role dari session yang diverifikasi kembali melalui authenticator pool setiap request. Resource: owner UUID dan lifecycle dari fungsi SQL resource_attributes, bukan body/query browser.
Policy pusat: backend/src/security/policy.ts. Gate role: middlewares/auth.ts. PostgreSQL 002/004 mengulang ownership/state secara atomik.
Default deny berlaku untuk anonymous, action tak dikenal, resource tidak ada, role tidak cocok, owner berbeda, dan lifecycle salah.

| Resource/action | Pengunjung | Siswa | Panitia | Admin |
|---|---|---|---|---|
| katalog publik | read | read | read | read |
| profil siswa | deny | own read/write sesuai SQL lifecycle | deny | deny |
| application read | deny | own | read | read |
| change major / upload | deny | own; draft/correction_requested | deny | deny |
| document download | deny | own | authorized read | authorized read |
| verify document | deny | deny | under_review | under_review |
| status transition | deny | submit/withdraw sesuai SQL | allowed workflow transitions | allowed workflow transitions |
| admin config/account | deny | deny | deny | allow; self-escalation guard SQL |
| audit viewer | deny | deny | deny | read |

ABAC matrix:
- ownerId == subject.id AND role applicant AND status draft/correction_requested → allow upload/edit.
- subject role committee/admin AND resource status under_review → allow verify.
- published result hanya terlihat sesuai schedule dan publication attribute SQL.
- active account/password_changed_at diverifikasi setiap protected request; role drift mengakhiri sesi.
Tidak ada atribut assignment panitia karena schema tidak memiliki penugasan tersebut.
Unit: policy.test.ts (seluruh role, anonymous, unknown action, non-owner, locked state).
Integration: security.integration.test.ts (3 role, cross-owner application/download, duplicate, submit, locked edit, verification, audit denial).
Operasional DBA/CI hanya lewat tooling/koneksi terpisah, bukan endpoint publik.
