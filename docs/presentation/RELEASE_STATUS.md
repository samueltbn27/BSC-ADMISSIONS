# Status final release dan handoff

Finalisasi paket: **3 Desember 2026**. Implementasi/regresi, push awal dan CI pertama dilaksanakan 2 Desember. Perubahan pada tahap ini hanya dokumentasi/evidence; tidak ada implementasi fitur/redesign ulang atau reset local state.

## Git delivery yang sudah terjadi

- Origin: `https://github.com/samueltbn27/BSC-ADMISSIONS.git`.
- Scope OAuth `workflow` benar-benar diverifikasi sesudah otorisasi manual pemilik; push `feature/professional-ui-ux` pada `999e261` berhasil.
- [PR #3](https://github.com/samueltbn27/BSC-ADMISSIONS/pull/3) dibuat dengan deskripsi keseluruhan security/UI, lalu **MERGED oleh akun `hoesnial`**, bukan merge otomatis agent. Merge commit main: `60053d8f3068238f51fff6663087a52a39e550e8`. PR #1/#2 sebelumnya merged.
- Fetch setelah merge membuktikan tree main sama dengan feature tip teruji. Migration security 004 dan redesign kini ada di main. Tidak ada force push atau penghapusan kontribusi tim.
- Paket presentasi dilanjutkan dari main pada **`codex/uts2-presentation-release`** karena PR #3 sudah merged sebelum paket selesai. Commit paket **`26e096d`** berhasil dipush dan [PR #4](https://github.com/samueltbn27/BSC-ADMISSIONS/pull/4) benar-benar dibuat ke main. PR ini dokumentasi/evidence saja dan tidak di-merge otomatis. Status tip berikutnya selalu diperiksa pada [live PR checks](https://github.com/samueltbn27/BSC-ADMISSIONS/pull/4/checks); jangan menganggap status run `999e261` sebagai hasil otomatis commit dokumentasi baru.

## CI dan hasil aktual

[Security quality gate run 46880118082](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/46880118082), head **`999e26107343cde6c15b101e66433a51e48dc6c7`**, event pull_request: **SUCCESS, 3/3 jobs**.

| Job / pemeriksaan | Hasil aktual |
|---|---|
| build-test-sca | Typecheck/build backend dan frontend PASS; unit-only 41 pass, 3 skipped pada 2 integration files; Python 5/5; npm audit kedua paket 0 vulnerabilities |
| database | PostgreSQL 18 service terpisah; migration/seed/guards/SQL **84 assertions**; provision fixture CI; DB/security opt-in **44/44 backend, 10 files, no skipped** |
| sast-secrets | Semgrep custom gate PASS; Bandit high gate PASS (0 high, 14 medium, 29 low); Gitleaks history no leaks |
| HTTPS lokal release | Sembilan bounded checks PASS dengan CA verified; `evidence/https-release.json` |
| Browser sebelumnya | Alur register→verified + SSO tiga role; 132 route/viewport, 17 interaksi, 541 sampel kontras; bukti redesign dipertahankan, tidak diklaim dijalankan ulang pada dokumen-only release |

Unit-only skipped adalah disengaja karena environment integrasi tidak diaktifkan pada job tersebut. Full job database benar-benar menjalankan ketiganya. Warning build annotation Zod dan warning actions/checkout@v4/setup-node@v4 tentang runtime Node20→24 tidak menggagalkan job; hardening/update action terpisah dari paket dokumentasi ini. Tidak ada kegagalan CI pada run tersebut yang perlu disamarkan atau dihindari dengan menghapus workflow.

Metadata dan cuplikan log disimpan pada `evidence/ci-999e261*`; screenshot memperlihatkan run nyata, bukan terminal tiruan. CI tip PR dokumentasi dinilai terpisah dari run ini dan hasil final dilaporkan pada PR checks/handoff. Pemeriksaan paket sebelum commit: 60 relative links tersedia, 12 hash salinan sesuai sumber, 13 gambar unik, empat diagram dan sembilan HTTPS checks; staged Gitleaks nol leaks, kemudian history scan 43 commits nol leaks pada `26e096d`. Setelah tip berubah, periksa live checks melalui PR; jangan menggunakan status lama sebagai bukti otomatis tip baru.

Run paket awal [47025739474](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/47025739474) pada `26e096d` dan run handoff [47025833753](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/47025833753) pada `2da7725` juga **SUCCESS 3/3 job**. Versi SVG offline ditambahkan setelah kedua run itu karena preview Mermaid GitHub masih loading saat diperiksa; semua SVG dirender lokal dan diperiksa. Tip setelah penambahan SVG harus tetap dinilai lewat checks PR #4, bukan diasumsikan lulus berdasarkan run sebelumnya.

## Status aplikasi dan batas kesiapan

URL **https://localhost:4443**, provider `https://localhost:8443/realms/bsc`. Setelah jeda sesi layanan host sempat berhenti; Docker/OrbStack, cluster existing, Keycloak dan backend dinyalakan kembali tanpa setup/reset. Backend/provider kembali HTTP 200 dengan CA verified, dan sembilan HTTPS smoke checks diulang sesudah pemulihan. Database demo, realm/account IDs, sertifikat, document key dan konfigurasi privat existing dipertahankan. Tidak ada pengujian sistem mitra.

Known issues: dashboard maksimum 100 baris terbaru; SSO akun baru membutuhkan linking operator; sesi/pending flow memory; Keycloak H2/development; local key/storage tanpa KMS/rotation/restore tervalidasi; upload tanpa antivirus/CDR; audit belum independent export/retention dan comprehensive read events; PII kolom/backup belum dienkripsi per kolom; target accessibility terbatas, bukan sertifikasi WCAG. Helper detail verified masih memiliki kalimat bantuan yang menyebut draft; kontrol write tetap terkunci dan backend policy lulus. Tidak ada perubahan fitur untuk menutupi keterbatasan ini.

Review implementer tersedia. Merge oleh pemilik bukan bukti approval independen jika review tidak tercatat. Kolaborasi Blue/Red, persetujuan mitra/dosen dan video aktual **PENDING EXTERNAL EXECUTION**. [Matriks tugas](UTS_REQUIREMENTS_MATRIX.md) menjelaskan pemenuhan, source-file variant dan gap tersebut.
