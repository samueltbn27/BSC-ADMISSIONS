# Findings register

Temuan berikut berasal dari review/scanner dan pengujian pengembang lokal pada 2 Desember 2026. Tidak ada temuan kelompok mitra yang diklaim. Severity mengikuti tool bila tersedia; risiko bisnis lengkap ada pada RISK_REGISTER.

| ID | Sumber / severity | Bukti / analisis | Tindakan / retest | Status |
|---|---|---|---|---|
| F-01 | Review runtime / medium | Logout SSO semula ditimpa redirect `/` pada callback layout, sehingga logout provider tidak dituju | Satu navigation owner pada dashboard-layout; browser siswa dan panitia mencapai provider logout dan session app 401 | FIXED, RETEST PASS |
| F-02 | Python TLS strict / medium | Leaf CA lokal tanpa AKI ditolak ssl.create_default_context Python 3.15 | Generator AKI/SKI/key usage; local certificate diterbitkan ulang; DAST dengan CA eksplisit 9 PASS | FIXED, RETEST PASS |
| F-03 | Semgrep GCM / medium | Decoder belum menyatakan expected auth tag length walaupun envelope memotong 16 byte | Set authTagLength 16 pada cipher/decipher; crypto/vertical tests PASS | FIXED; scanner retest lihat hasil final |
| F-04 | Semgrep direct response / warning | Bytes download dianggap user HTML sink; jalur sebenarnya private binary attachment, tervalidasi PDF/PNG/JPEG, nosniff | Tambahkan allowlist MIME read; annotation satu baris dengan alasan. Download/ownership tests PASS | TRIAGED false positive XSS pada sink ini; upload active content residual tetap terbuka |
| F-05 | Semgrep parse / warning | Teks JSX ampersand menyebabkan dua partial parse warnings | Encode entity ampersand, output visual sama, frontend build PASS | FIXED; scanner retest lihat hasil final |
| F-06 | Bandit B608 / medium, 12 lokasi | SQL administratif dibentuk dari migration names/SQL statis, random token atau literal escaped; bukan input HTTP. database.py:52/65/71/84/86/99/107; demo.py:103/104/109/120; security_demo.py:89 pada run awal | Inspeksi context dan quoting; tests migration/integrasi PASS. Tidak melakukan nosec global | TRIAGED, accepted local tooling boundary; future DB adapter prepared administrative values |
| F-07 | Bandit B108 / medium, 2 lokasi | Socket `/tmp/bsc-demo-UID`; existing demo.py membuat directory private 0700 dan marker workspace. Security setup menggunakan cluster yang sama | Permission checks/test dan demo marker; masih bergantung host trusted | TRIAGED residual local filesystem trust |
| F-08 | Bandit low, 29 lokasi | B603=15 subprocess arrays; B607=6 PATH commands; B404=5 import subprocess; B101=3 asserts pada DAST test | Tidak memakai shell=True; check return; operator/PATH trusted. Assert pada runner test memerlukan Python normal tanpa `-O` | TRIAGED, high-only gate PASS; bukan zero-findings |
| F-09 | Frontend build warning / low | Awalnya bundle utama sekitar 523 kB dan annotation dependency | Redesign `bcca385` memakai lazy routes; initial bundle sekitar 311 kB, build lokal/CI PASS | PARTIALLY REMEDIATED: large-chunk warning resolved; annotation dependency masih ada |
| EXT-01 | Assessment mitra | Belum ada sesi, izin, bukti atau severity | Isi sesudah RoE disetujui dan eksekusi | PENDING EXTERNAL EXECUTION |

Scanner tambahan tidak membuktikan aplikasi bebas kerentanan. Jangan mengubah temuan eksternal menjadi CLOSED sebelum pemilik dan tester memverifikasi.
