# Narasi presentasi

Gunakan bersama VIDEO_RECORDING_SCRIPT; ini naskah yang bisa dibaca, bukan laporan bahwa video sudah selesai.

“Kami mengembangkan BSC Admissions secara incremental dari Demo V1. React dan Express tetap digunakan, sedangkan PostgreSQL mempertahankan fungsi dan constraint kontribusi database tim. Python digunakan untuk tooling, sehingga kebutuhan secure coding diterapkan sesuai stack aktual.”

“Threat modeling memakai STRIDE. Kami memetakan aliran data dan trust boundary browser, backend, provider, database dan storage. Ancaman spoofing ditangani autentikasi dan validasi OIDC; perubahan data tanpa hak ditangani role, kepemilikan dan status; repudiation ditangani audit. Risiko DoS dan admin host belum seluruhnya dihilangkan.”

“RBAC membatasi siswa, panitia dan admin. ABAC menambahkan identitas pemilik dan lifecycle pendaftaran. Siswa dapat mengganti dokumen pada draft atau koreksi; sesudah submit akses edit ditolak. Pengujian mengakses API langsung agar kontrol tidak bergantung menu frontend.”

“OAuth 2.0 digunakan melalui Authorization Code dengan PKCE; OpenID Connect menyediakan identitas terverifikasi. Keycloak menjadi provider lokal. Backend memvalidasi state, nonce, signature, issuer, audience dan expiration melalui library standar. Issuer dan subject ditautkan eksplisit ke akun; role PostgreSQL menjadi sumber kewenangan. Login lokal Argon2id tetap tersedia.”

“HTTPS dipakai pada aplikasi dan provider, serta TLS pada koneksi database backend. Dokumen disimpan dengan AES-256-GCM dan hanya didekripsi setelah authorization. Key tidak masuk Git. Pengujian menolak ciphertext yang berubah. Kami belum mengklaim field PII database, seluruh backup, atau deployment produksi telah terenkripsi.”

“Security event dicatat dari aktivitas backend dan ditampilkan untuk admin. Event menyimpan ID aktor, role, aksi, hasil dan correlation ID tanpa password atau token. Runtime tidak dapat menghapus audit; pemilik database masih mempunyai kuasa DDL sehingga audit sink independen tetap pekerjaan lanjutan.”

“Unit, API, database, Python, build, scanner dan local dynamic baseline dijalankan dengan data sintetis. Kami membedakan tool findings, false-positive analysis, remediation dan retest. Status workflow remote hanya mengikuti bukti GitHub, dan DAST smoke bukan pentest lengkap.”

“Kolaborasi Red/Blue Team dan rekaman aktual membutuhkan kelompok mitra, persetujuan scope dan pelaksanaan. Sampai ada bukti, statusnya PENDING EXTERNAL EXECUTION. Panduan dan RoE sudah disiapkan. Produk ini prototype akademik dengan keterbatasan sesi memory, KMS, antivirus, backup dan deployment.”

Sesudah sesi eksternal nyata, ganti paragraf pending dengan hasil aktual dari report, termasuk temuan yang belum selesai. Jangan mengubahnya berdasarkan rencana saja. Implementasi 2 Desember 2026 tidak dijadikan bukti penyelesaian Sprint 1 tanggal 2–8 November 2026.
