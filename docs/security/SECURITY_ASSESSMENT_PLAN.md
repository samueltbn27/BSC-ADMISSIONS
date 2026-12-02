# Controlled assessment plan

Status kedua sesi: **PENDING EXTERNAL EXECUTION**. Paket ini tidak menyatakan pentest telah dilakukan.

Sebelum mulai, dua kelompok mengisi dan menyetujui `RULES_OF_ENGAGEMENT.md`. Gunakan lingkungan disposable, akun sintetis dan pendamping pemilik sistem/dosen. Jangan mengarahkan tool ke GitHub/public hosting atau sistem kelompok lain sebelum scope tertulis ada.

## Session A — BSC sebagai Blue Team

1. Pemilik menyiapkan demo HTTPS, provider, DB fixture, backup key privat dan baseline commit; catat waktu dan akun role tanpa password pada laporan.
2. Kelompok mitra menguji hanya endpoint/akun yang disepakati. Checklist: anonymous 401; siswa ke staff 403; owner A/B; state lock; invalid input/file; replay/invalid OIDC callback; logout; audit event dan private download.
3. BSC memantau kesehatan dan viewer audit admin, mencocokkan correlation ID dan waktu. Tidak perlu membagikan DB superuser/key/credential admin provider.
4. Temuan ditulis dengan request yang telah direduksi, expected/actual, risiko, screenshot aman. Hentikan pada stop conditions RoE.
5. Blue melakukan minimal fix, regression dan retest bersama; catat commit dan bukti. Hanya temuan terverifikasi mendapat status CLOSED.

## Session B — BSC sebagai Red Team

1. Tunggu izin tertulis, target lokal/staging persis, akun dan batas waktu dari mitra. Sampai itu tersedia: NOT RUN.
2. Bandingkan behavior terhadap kontrak mitra: authentication, session logout, role/ownership/state, input/output validation, safe upload/download, error redaction dan audit visibility.
3. Gunakan request manual berjumlah kecil; local scanner hanya bila secara eksplisit diizinkan. Tidak ada brute force, eksploitasi publik, pencurian data, persistence, lateral movement atau destructive test.
4. Laporkan bukti minimum dan saran mitigasi secara privat ke pemilik; tunggu fix dan retest dalam scope sama. Jangan menyalin data nyata.

Saran timebox per sesi: briefing 10 menit, verifikasi 20 menit, pembahasan 10 menit; ini usulan, bukan jadwal yang sudah disepakati. Gunakan `FINDINGS_REGISTER.md`, `REMEDIATION_REPORT.md`, `RED_BLUE_TEAM_REPORT.md` untuk hasil aktual. Local developer tests tidak dihitung sebagai kolaborasi eksternal.
