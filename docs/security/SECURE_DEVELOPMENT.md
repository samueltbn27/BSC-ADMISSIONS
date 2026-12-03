# Secure development dan review

Scope review: perubahan terhadap `4bd52aa` pada branch security. Review ini dilakukan oleh implementer; belum merupakan approval independen anggota tim.

## Keputusan yang ditinjau

- Tetap React/Express/PostgreSQL; Python untuk migration/setup/DAST. SQL fungsi lama Husni tetap menjadi lapisan otorisasi dan transaksi bisnis; migration 004 additive, tidak mengubah 001–003.
- Policy terpusat menambah ABAC lifecycle dan tetap memanggil fungsi SQL yang mengulang ownership/state secara atomik. Pemeriksaan sebelum write filesystem tidak mengganti otorisasi DB.
- Library standar `openid-client`/`jose`, Node crypto; tidak ada authorization server atau algoritma buatan. Token hanya hidup selama callback backend; browser memperoleh opaque session cookie.
- Identity linking hanya DBA dari issuer+subject. Role claim provider tidak memberikan privilege. Middleware memuat account/role aktif dari DB pada request authenticated.
- Filesystem dan DB tidak memiliki satu transaksi bersama. File gagal metadata dibersihkan; process crash masih bisa menyisakan orphan. Audit keamanan gagal mengembalikan 503 dan mencabut sesi; mutasi bisnis yang sudah committed tidak di-rollback oleh supplementary audit.
- Python subprocess menggunakan array argv dan `check=True`/exit check, tanpa shell. SQL administratif memakai literal escaping dan identifier/filename tervalidasi; bukan endpoint publik. Operator lokal dan PATH tetap dipercaya.
- Secret disimpan private owner-only; `O_NOFOLLOW` menolak symlink. AES key tidak diregenerasi ketika ciphertext masih dibutuhkan. DB runtime/auth memakai role terpisah tanpa direct table grant.

## Checklist sebelum commit/review

- [x] Diff additive, migration existing tidak ditulis ulang.
- [x] Source/config template tidak memuat password/token/client secret/key.
- [x] Backend deny seluruh kombinasi role/owner/state yang tidak sah; negative tests tersedia.
- [x] Input server-side divalidasi dan prepared SQL business calls dipertahankan.
- [x] Output error tidak memuat SQL/stack/raw token; audit metadata allowlist.
- [x] Dependency lock updated; SCA lokal nol findings pada waktu scan.
- [x] Regresi DB/API, crypto/protocol tests, builds dan local scan dijalankan.
- [x] Screenshot diperiksa; credentials tidak direkam.
- [ ] Review independen dan persetujuan anggota tim.
- [x] Workflow implementasi remote PASS 3/3 job pada `999e261`, run `46880118082`; PR #3 kemudian merged oleh pemilik. CI paket dokumentasi diperiksa terpisah pada PR terbaru.
- [ ] KMS, audit sink independen, backup restore, antivirus/CDR, load dan deployment security review.

Pipeline `.github/workflows/security.yml`: TypeScript static checks, frontend tsc/build, unit/integration/SQL/Python, Semgrep empat custom rules, Bandit high gate, npm audit high gate dan Gitleaks history. DAST lokal terpisah karena CA/IdP tidak tersedia dalam CI. Local pipeline parity tidak menggantikan status workflow GitHub.

Configuration management: dependency lock dan scanner versions dikunci; Docker provider `26.4.7`. Penggunaan tag/image/actions masih perlu digest/SHA pinning serta update policy sebelum produksi. Review findings pada `FINDINGS_REGISTER.md` dan risiko pada `RISK_REGISTER.md`.
