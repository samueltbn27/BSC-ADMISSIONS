# Encryption
| Kelas | Data aktual | Proteksi aktual |
|---|---|---|
| Public | jurusan, tahapan, periode aktif | HTTPS, output escaping |
| Internal | status teknis, correlation ID | RBAC; audit admin-only |
| Confidential | nama, telepon, alamat, tanggal lahir, histori | ownership/RBAC, PostgreSQL TLS, FileVault host teramati ON |
| Restricted | password hash, cookie, dokumen, key | Argon2id; HttpOnly/Secure; AES-GCM files; file key 0600 |

Transit: browser/backend https://localhost:4443; IdP HTTPS 8443; backend→PostgreSQL CA-verified TLS (PGSSL_CA_FILE).
Observed pg_stat_ssl: TLSv1.3 / TLS_AES_256_GCM_SHA384 untuk koneksi backend.
Administrative Unix socket berada di direktori owner-only, bukan jalur TCP browser.
DAST Python memverifikasi CA, tanpa disable certificate validation. Browser automation memakai pengecualian CA self-signed pada task lokal; manual demo sebaiknya trust CA lokal terlebih dahulu.

At rest dokumen: AES-256-GCM dari node:crypto. Format BSCENC01 + 12-byte nonce acak + 16-byte auth tag + ciphertext. AAD adalah storage key unik (mencegah penukaran antarfolder/objek). Metadata DB tetap plaintext sesuai existing schema.
Upload memvalidasi sebelum mengenkripsi. Download mengotorisasi sebelum dekripsi; plaintext hanya pada memori/response TLS. File lama dikonversi offline oleh encrypt-storage.ts dengan temporary file 0600 + rename atomik; tidak ada fallback plaintext saat key aktif.
Key adalah 32 raw random bytes dari secrets.token_bytes, owner-only dan di luar folder uploads. loadKey menolak symlink, permission longgar, pemilik berbeda, dan panjang salah.
Password tetap hash Argon2id, bukan encrypted reversible.

Lifecycle: generate sekali; backup key secara terpisah/encrypted oleh operator; restrict host access; jangan commit; restore diuji sebelum produksi. Rotasi belum diotomasi: hentikan server, backup terkontrol, decrypt dengan key lama dan encrypt ulang dengan key baru pada lokasi privat, verifikasi seluruh file, baru switch key. Jangan menimpa key di tempat.
Key deletion membuat dokumen tidak dapat dipulihkan. Kehilangan key adalah risiko OPEN, bukan fitur reset keamanan.

Evidence: encryption.test.ts (roundtrip, random nonce, tamper/wrong key/wrong AAD/config rejection); integration live memeriksa magic ciphertext, download byte-identik, cross-owner 403. Host fdesetup: FileVault is On.
Keterbatasan: DB field PII dan dump tidak memakai column encryption; FileVault melindungi disk host saat terkunci, bukan dari proses dengan privilege host/DBA. Backup/remote disk dan KMS belum diverifikasi; tidak mengklaim enkripsi seluruh deployment.
