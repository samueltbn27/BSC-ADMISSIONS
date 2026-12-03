# Blue Team: pengujian LAN terkontrol

Hanya untuk sistem milik kelompok ini, data sintetis, Wi-Fi yang disepakati, izin ruang lingkup dan pendampingan dosen. Status pengujian perangkat kedua serta kegiatan mitra tetap **PENDING EXTERNAL EXECUTION** sampai benar-benar dilakukan. Gunakan formulir persetujuan/temuan pada [paket kolaborasi](presentation/EXTERNAL_COLLABORATION.md).

## Menjalankan dan menutup akses

Prasyarat: Node sesuai README, PostgreSQL 18, Java 21 atau lebih baru, dependency npm terpasang. Pertama kali, script menyalin distribusi Keycloak 26.4.7 dari container existing `bsc-security-keycloak` yang sudah tersedia. Tidak melakukan pull atau membuat container. Alternatif: tempatkan distribusi versi tersebut di `.local/blue-team/keycloak/`. Selanjutnya provider LAN berjalan sebagai proses Java native dengan heap maksimal 384 MB dan dua prosesor aktif. Java 25 dapat mengeluarkan warning Netty deprecated API; ini bukan hasil pentest.

```bash
python3 scripts/blue_team.py start
# Bila IP otomatis tidak tepat:
# python3 scripts/blue_team.py start --host 192.168.1.20
python3 scripts/blue_team.py status
python3 scripts/blue_team.py logs
```

Startup mencetak URL dengan IP Wi-Fi aktual:

| Layanan | Akses |
|---|---|
| Aplikasi | `https://IP_WIFI:9443` |
| Login SSO/discovery realm `bsc-blue` | `https://IP_WIFI:9444` |
| Monitoring operator | **`https://localhost:9445/blue-team`**, hanya laptop ini |
| PostgreSQL terpisah | `127.0.0.1:55442` dan socket privat; jangan dibagikan |
| Provider upstream/manajemen | loopback 9544/9545/9546; tidak dibagikan |
| Demo existing | tetap `https://localhost:4443`, tidak di-reset |

Script hanya menerima IPv4 RFC1918 yang benar-benar terpasang pada laptop. Tidak menggunakan `0.0.0.0`, public tunnel atau perubahan firewall. Jika Wi-Fi berganti/IP berubah: stop, lalu start kembali; realm LAN dan identity link disesuaikan. IP publik/loopback/link-local ditolak sebagai alamat LAN.

Untuk menutup sesi:

```bash
python3 scripts/blue_team.py stop
python3 scripts/blue_team.py status
```

Stop menutup listener LAN/monitor, proses Keycloak native dan cluster Blue Team saja. Data pengujian, key, akun dan sertifikat tetap tersimpan; demo existing tetap berjalan. Stop/start ulang tidak membuat akun/password baru. Jangan menjalankan `demo.py reset` untuk mengulang sesi LAN. Gunakan akun/pendaftaran sintetis baru bila perlu.

Di macOS, proses `caffeinate` menahan idle sleep selama supervisor hidup tanpa mengubah pengaturan daya permanen. Tetap buka tutup laptop, pertahankan Wi-Fi dan sambungkan daya saat sesi. Menutup tutup laptop atau berpindah jaringan tetap dapat memutus akses. Jangan menjalankan stop/start saat mitra sedang menguji kecuali sesuai stop condition yang disepakati.

## Menyiapkan perangkat mitra

1. Tetapkan target **hanya dua URL LAN di atas**, metode, durasi dan batas request bersama dosen. Port PostgreSQL, monitoring, provider upstream dan sistem lain di luar scope.
2. Hubungkan kedua perangkat ke Wi-Fi yang sama. Catat IP yang dicetak startup; alamat tersebut dapat berubah.
3. Bagikan **hanya** `.local/blue-team/ca.pem` sebagai sertifikat publik. Verifikasi fingerprint SHA-256 melalui saluran terpisah sebelum mitra memasangnya sebagai trust anchor pada profil uji. Jangan menonaktifkan validasi TLS atau memakai `curl -k`. Jika CA akademik existing tersedia, leaf LAN ditandatangani CA tersebut tanpa mengubah sertifikat, key atau serial existing; jika tidak, dibuat CA latihan privat baru.
4. Buka URL aplikasi dan SSO dari perangkat mitra. Sertifikat mencakup IP yang dipilih. Jika browser menampilkan peringatan, perbaiki trust/masa berlaku/IP; jangan lanjutkan dengan bypass warning.
5. Operator membaca `.local/blue-team/accounts.json` secara privat. Enam akun/password acak khusus LAN berbeda dari demo existing. Bagikan hanya akun sintetis role yang disepakati; akun admin/panitia tidak dibagikan tanpa masuk scope. Jangan merekam layar berisi file ini. Registrasi publik hanya dapat membuat siswa; SSO akun baru membutuhkan identity linking operator seperti implementasi existing.
6. Jalankan satu login, satu akses yang diizinkan, satu akses yang ditolak, kemudian cocokkan correlation ID di monitoring/audit. Bukti laptop sendiri tidak menggantikan langkah perangkat kedua ini.

Jika mitra tidak dapat tersambung, periksa IP, Wi-Fi client isolation, VPN dan kebijakan jaringan sekolah. Izinkan hanya aplikasi/port latihan yang disepakati melalui pengaturan firewall biasa bila diperlukan; jangan mematikan firewall. Script tidak mengubah pengaturan jaringan tersebut.

## Monitoring dan batas bukti

Dashboard memakai komponen, warna dan CSS lokal aplikasi. Polling read-only setiap tiga detik, dapat dijeda; grafik berisi request yang benar-benar selesai, agregat per menit maksimal 60 menit. Uptime adalah umur proses monitoring/aplikasi LAN, memori adalah RSS proses Node, bukan seluruh laptop. Kesehatan database dan provider diperiksa setiap sepuluh detik dengan TLS upstream diverifikasi. HTTP 401, 403, 429 dan 5xx adalah **sinyal**, bukan bukti serangan atau insiden terkonfirmasi. Misalnya `auth/me` tanpa sesi juga dapat menghasilkan 401 yang normal.

- Mencatat status/latensi HTTP aplikasi dan proxy SSO, serta error login Keycloak dari event listener yang diubah menjadi label tetap sebelum disimpan. Satu flow dapat menghasilkan lebih dari satu sinyal; angka bukan jumlah penyerang/insiden unik.
- Tidak menyimpan body, query, pathname bebas, email, IP klien, password, token, cookie atau isi dokumen. Route berasal dari template Express; request ID acak dibuat server, bukan dipercaya dari klien.
- Security audit menggunakan correlation ID yang sama dengan header `X-Request-Id`. Audit bisnis existing tetap ditampilkan terpisah karena tidak memiliki correlation ID pada skemanya. Event Keycloak yang diringkas tidak diklaim memiliki ID korelasi backend yang sama.
- Buffer 300 event dan tiga file JSONL sekitar 1 MB masing-masing; metrics/reset buffer dimulai saat proses restart. `logs` mengikuti file aktif; Ctrl+C hanya menutup pembaca. Database audit append-only tetap mengikuti constraint existing, **tidak dipangkas otomatis**. Batasi durasi sesi dan kelola retensi database latihan oleh operator sesudah kebutuhan bukti disepakati.
- Audit monitoring memakai login database terpisah yang hanya dapat membaca kolom waktu/peran/action/result/correlation. Tidak memiliki akses identitas/password/isi dokumen, fungsi mutasi atau privilege runtime. Monitoring tidak meneruskan actor buatan ke fungsi bisnis.
- Loopback binding, Host allowlist, penolakan Origin asing/cross-site dan tanpa CORS melindungi endpoint monitoring dari LAN/rebinding. Tidak ada autentikasi monitoring tambahan: seluruh proses/pengguna lokal laptop termasuk dalam batas kepercayaan dan dapat membaca dashboard. Gunakan laptop operator yang tepercaya; jangan membuka remote desktop/port forward monitoring.
- Proxy SSO hanya membuka endpoint OIDC/login-actions realm latihan dan resources. `/admin`, realm lain, account console, health/metrics dan path traversal ditolak. HTTPS ke upstream tetap diverifikasi; request dibatasi 300/menit/IP dan body 128 KB. Realm juga memakai brute-force protection. Rate limit aplikasi existing tetap aktif.

Jangan mencoba flooding untuk membuktikan monitoring. Gunakan beberapa request terkontrol yang sudah disetujui, simpan correlation ID dan waktu, lalu triage bersama dosen.

## Telegram opsional

1. Di Telegram, buka akun resmi **@BotFather**, jalankan `/newbot`, simpan token secara privat. Buat chat khusus operator, mulai percakapan dengan bot tersebut, atau undang bot ke grup privat sesuai kebutuhan. Dapatkan chat ID melalui `getUpdates` pada Bot API secara privat; jangan memasukkan token ke browser/history/screenshot atau layanan pengecek pihak ketiga.
2. Buat file `.local/blue-team/telegram.env` pada editor lokal dengan permission **0600**, atau ekspor dua environment variable berikut sebelum `start`. Jangan commit file ini.

```dotenv
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

3. Stop/start mode Blue Team agar konfigurasi baru dibaca, lalu:

```bash
python3 scripts/blue_team.py telegram-test
```

Hasil `SENT` berarti API Telegram mengakui pesan; cocokkan di chat operator. `DISABLED` berarti konfigurasi tidak lengkap/valid; `FAILED` berarti jaringan/API bermasalah; `SUPPRESSED` berarti cooldown/batas sedang aktif. Tanpa konfigurasi atau internet, monitoring tetap berfungsi. Tidak ada tes pengiriman nyata yang diklaim sebelum token/chat disediakan dan pesan benar-benar diterima.

Pesan hanya berisi label tetap, pemberitahuan bahwa sinyal perlu ditinjau dan ID korelasi acak yang valid. Tidak menyertakan akun, alamat IP/URL, detail exception, body, password atau token. Maksimal lima percobaan per menit dan satu per jenis dalam 60 detik, satu kiriman aktif, timeout tiga detik, tanpa antrean/retry tak terbatas. Pengiriman best effort; bukan mekanisme jaminan deteksi/response. Bot tidak menerima command untuk mengelola aplikasi.

Rujukan konfigurasi: [Keycloak hostname](https://www.keycloak.org/server/hostname), [reverse proxy](https://www.keycloak.org/server/reverseproxy), [management interface](https://www.keycloak.org/server/management-interface), [realm import](https://www.keycloak.org/server/importExport), [Telegram Bot API](https://core.telegram.org/bots/api#sendmessage).

## Memeriksa kembali secara lokal

Saat layanan aktif, jalankan `python3 tests/blue_team_lan.py` untuk 45 pemeriksaan HTTPS terkontrol pada IP laptop sendiri. Script menolak target yang bukan alamat terpasang pada laptop dan tidak menonaktifkan TLS. Perintah ini memakai akun sintetis dan menghasilkan beberapa audit/sinyal kegagalan yang disengaja; beri jarak lebih dari 60 detik sebelum pengulangan agar tidak terkena rate limit login. Untuk hasil dan batas bukti, lihat [laporan verifikasi](BLUE_TEAM_TESTING.md).

## Checklist sesi Blue Team

- [ ] Persetujuan dosen/mitra: target, waktu, metode, rate dan stop condition terdokumentasi.
- [ ] Semua data sintetis; kredensial/key/sertifikat privat tidak berada di rekaman.
- [ ] Fingerprint CA diverifikasi dan trust dipasang pada perangkat mitra.
- [ ] Kedua URL LAN diakses dari perangkat kedua; login/SSO diuji nyata.
- [ ] Monitoring dan database terbukti tidak terbuka dari perangkat kedua.
- [ ] RBAC/ownership/state rule/encrypted upload dicoba dalam scope yang disepakati.
- [ ] Timestamp dan correlation ID dicocokkan; sinyal ditriase sebelum disebut insiden.
- [ ] Temuan, dampak, remediation dan retest ditulis tanpa data pribadi.
- [ ] Stop dijalankan dan kedua port LAN diperiksa tertutup dari perangkat mitra.
- [ ] CA latihan dihapus dari trust perangkat mitra setelah bukti tidak lagi memerlukannya.

Checklist ini persiapan, bukan klaim kegiatan kolaborasi sudah selesai.

## Wazuh SIEM lokal (opsional, privat)

Wazuh dijalankan sebagai single-node resmi pada Docker/OrbStack ARM64. Setup mengunduh tag `v4.14.11` ke `.local/blue-team/wazuh-docker` (di-ignore Git), membuat password acak lokal dengan mode 0600, membuat sertifikat internal, dan memasang custom decoder/rule serta integrasi Telegram. Dashboard hanya listen di `127.0.0.1:9446`; Indexer di `127.0.0.1:19200`; port agent/API juga loopback. Tidak ada port Wazuh yang dibuka ke Wi-Fi Red Team.

```bash
python3 scripts/blue_team.py wazuh-setup
python3 scripts/blue_team.py wazuh-start
python3 scripts/blue_team.py wazuh-status
python3 scripts/blue_team.py wazuh-logs
python3 scripts/blue_team.py wazuh-test
python3 scripts/blue_team.py wazuh-stop
```

URL dashboard privat: `https://localhost:9446`. Kredensial admin hanya berada di `.local/blue-team/wazuh.env`; jangan menaruhnya di rekaman atau membagikannya ke mitra. Manager membaca `.local/blue-team/events.jsonl`, `keycloak-security.jsonl`, serta `pg-logs/postgres.log` sebagai sumber lokal read-only. Rule severity 10+ dapat memanggil `infra/wazuh/custom-telegram` dengan cooldown dan deduplikasi. Tidak ada active response, auto-block, atau counterattack.

Jika image Wazuh belum tersedia, pull pertama dapat memakan waktu dan beberapa gigabyte. Stack Wazuh tidak perlu dijalankan saat demo aplikasi biasa; `blue_team.py start/status/stop` tetap mengendalikan LAN application/SSO/monitor secara terpisah. Status `wazuh-status` adalah bukti komponen SIEM, sedangkan pesan Telegram harus dicocokkan manual di chat operator.
