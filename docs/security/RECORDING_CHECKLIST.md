# Checklist rekaman

Status video: PENDING EXTERNAL EXECUTION.

Sebelum rekaman:

- [ ] Catat branch/commit, tanggal, nama operator dan status workflow aktual.
- [ ] Jalankan DB, provider, HTTPS backend + built frontend; login ketiga role.
- [ ] Trust hanya CA lokal yang benar; jangan tampilkan private key atau bypass seolah TLS sudah dipercaya.
- [ ] Siapkan fixture draft/under_review dan PDF/foto sintetis; jika reset, sinkronkan realm dan akun.
- [ ] Sembunyikan akun password, `.env`, realm import, cookie, Authorization header, code callback dan raw token.
- [ ] Matikan notifikasi pribadi; periksa screenshot dan framing terminal.
- [ ] Buka diagram, matrix, test summary dan finding report yang benar-benar dijalankan.
- [ ] Untuk kolaborasi: identitas/izin/jadwal/scope/stop conditions dan persetujuan rekaman sudah disepakati.

Saat rekaman:

- [ ] Enam belas segmen mempunyai aksi, expected result dan bukti aktual.
- [ ] Denial menggunakan akun sintetis dan resource yang diizinkan untuk assessment.
- [ ] Rekam logout provider, bukan hanya menu hilang.
- [ ] Nyatakan batas AES document encryption, audit DBA trust, Bandit triage dan DAST smoke.
- [ ] Jangan menyatakan sesi Red/Blue telah selesai bila belum dilaksanakan.

Sesudah rekaman:

- [ ] Tonton seluruh frame untuk secrets/data pribadi; potong atau rekam ulang bagian bocor dan rotasi secret bila terpapar.
- [ ] Cocokkan narasi dengan actual report, commit dan status PASS/PARTIAL/PENDING.
- [ ] Simpan bukti privat dan distribusikan hanya sesuai izin peserta.
- [ ] Isi link/durasi video dan laporan kolaborasi setelah benar-benar tersedia.
- [ ] Hentikan instance lokal setelah dipakai; cabut trust CA bila tidak lagi diperlukan.
