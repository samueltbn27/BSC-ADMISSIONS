# Paket pelaksanaan dengan mitra dan dosen

**PENDING EXTERNAL EXECUTION.** Belum ada sesi Blue/Red, persetujuan mitra, hasil penetration test eksternal, atau video aktual. Dokumen ini adalah bahan yang harus diisi bersama, bukan izin tersirat untuk menguji target lain. Tidak ada pengujian sistem kelompok lain yang dijalankan otomatis.

Gunakan [RoE existing](../security/RULES_OF_ENGAGEMENT.md) dan [assessment plan](../security/SECURITY_ASSESSMENT_PLAN.md) sebagai dokumen ruang lingkup utama. Isi berikut melengkapi format presentasi; jangan menggandakan persetujuan dengan nilai berbeda.

## Persetujuan sebelum Session A/B

| Isian | Nilai aktual sebelum mulai |
|---|---|
| Mitra, peserta dan pemilik target | Belum diisi bersama mitra |
| Pendamping dosen / bukti persetujuan | Belum tersedia |
| Target URL, commit, environment | Belum disepakati; hanya target disposable yang diberikan pemilik |
| Sesi A: BSC Blue / mitra Red | Jadwal Asia/Jakarta dan persetujuan belum tersedia |
| Sesi B: BSC Red / mitra Blue | Jadwal Asia/Jakarta dan persetujuan belum tersedia |
| Akun/role sintetis, kanal privat | Disediakan pemilik di luar dokumen publik; tanpa password dalam laporan |
| Metode, tools, batas request, waktu | Harus disepakati tertulis; usulan ≤1 request/detik, tanpa concurrency |
| Penyimpanan/penghapusan bukti | Sepakati pemilik, lokasi privat, redaksi dan masa simpan |
| Persetujuan rekaman dan publikasi | Semua peserta/pemilik/dosen sesuai aturan kelas; belum tersedia |

Stop jika layanan terganggu, scope ambigu, data nyata/secret terlihat, waktu habis atau pemilik meminta berhenti. Jangan brute force, DoS, malware, destructive write, mengambil secret, persistence, memperluas jaringan atau menggunakan akun nyata.

## Checklist kontrol untuk kedua sesi

Semua baris **NOT RUN eksternal** sampai dilaksanakan. Isi expected/actual; tanda centang tidak boleh dipakai untuk hasil yang belum diuji.

| Kontrol | Cara verifikasi yang harus disetujui | Expected | Actual / bukti |
|---|---|---|---|
| Auth/sesi | Request protected tanpa sesi; logout akun uji | 401 setelah logout | NOT RUN eksternal |
| RBAC | Siswa ke endpoint petugas/admin yang disepakati | 403, data tidak dikirim | NOT RUN eksternal |
| ABAC owner | Dua resource sintetis yang disediakan pemilik | Owner B tidak dapat diakses A | NOT RUN eksternal |
| ABAC lifecycle | Write pada draft vs submitted yang disediakan | Hanya state yang diizinkan dapat berubah | NOT RUN eksternal |
| OIDC | Callback invalid/expired yang aman dalam scope | Ditolak, tidak membuat sesi | NOT RUN eksternal |
| Input/upload | Payload invalid pendek dan file inert | Error aman; tanpa SQL/stack | NOT RUN eksternal |
| Private download | Akses sah vs non-owner | Otorisasi sebelum bytes dikirim | NOT RUN eksternal |
| TLS/encryption | Sertifikat/hasil test pemilik; tanpa akses key | CA valid dan bukti proteksi sesuai desain | NOT RUN eksternal |
| Audit | Denial/mutasi → viewer pemilik → correlation | Event aktual, secret tidak dicatat | NOT RUN eksternal |

## Format finding dan remediation

```text
Finding ID / sesi / tanggal Asia/Jakarta:
Target + commit + izin/RoE yang berlaku:
Role dan akun sintetis (tanpa password):
Kontrol / precondition / langkah minimum:
Expected:
Actual + status HTTP + correlation ID:
Bukti yang sudah direduksi:
Impact, likelihood, severity dan alasan:
Rekomendasi:
Owner fix yang disepakati / target waktu:
Commit perbaikan / test regresi:
Retest oleh siapa / tanggal / expected / actual:
Status OPEN / FIXED-PENDING-RETEST / CLOSED beserta bukti:
Residual risk dan keputusan pemilik:
```

Jangan menutup finding hanya karena patch ditulis. `../security/FINDINGS_REGISTER.md` berisi temuan pengembang lokal; jangan menyebutnya hasil mitra. Setelah sesi, tambahkan hasil aktual dan verifier ke register/remediation/Red-Blue report dengan provenance yang jelas.

## Cue video kegiatan aktual

1. Rekam identitas peserta yang menyetujui, target/commit, RoE dan pembagian role; jangan merekam credential.
2. Session A: mitra menunjukkan satu verifikasi yang disetujui; BSC memantau health/audit dan menjelaskan expected/actual.
3. Catat finding atau hasil sesuai kenyataan. Jika tidak menemukan isu, batasi klaim pada kontrol/skenario yang diuji.
4. Session B: tukar peran setelah izin target mitra lengkap; BSC menguji hanya checklist yang disepakati, mitra memantau.
5. Rekam triage, minimal fix bila ada, serta retest dalam scope. Tampilkan commit dan bukti yang telah direduksi.
6. Tutup dengan risiko tersisa dan peserta/verifier. Tinjau seluruh frame sebelum berbagi.

Naskah aplikasi lengkap: `UTS2_FINAL_PRESENTATION_GUIDE.md`; naskah 16 segmen existing: `../security/VIDEO_RECORDING_SCRIPT.md`. Bagian kegiatan eksternal tetap ditandai pending bila belum terlaksana; tidak ada video simulasi yang dinyatakan sebagai pelaksanaan nyata.
