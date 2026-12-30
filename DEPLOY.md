# Catatan Rilis — English For Nusantara

## v2.6.0 (30 Des 2026) — Dropdown kelas: pilihan "Semua Kelas"

Permintaan: hasil cetak tidak lagi per kelas, tetapi berlaku untuk semua kelas yang diajar.

| Sebelum | Sesudah |
|---|---|
| Dropdown kelas hanya berisi satu rombel per pilihan | Ditambah opsi **Semua Kelas (N)** di dropdown header dan di dropdown "Tinjau Rombel" pada modul Alokasi Waktu |
| Kalender, legenda, dan tabel hasil selalu memakai rombel yang sedang ditinjau | Mode Semua Kelas: kalender menandai gabungan hari mengajar semua kelas, legenda memuat rincian per kelas, tabel hasil berisi seluruh kelas, keterangan harian menyebut kelas yang belajar tiap tanggal |
| Tombol "Tinjau Rincian" dan dropdown rombel di modul memanggil `switchRombel` yang **tidak pernah didefinisikan** | `switchRombel()` didefinisikan; keduanya kini berfungsi |
| `changeActiveRombel` tidak mengenal mode gabungan | Menerima `__SEMUA__`; memilih satu kelas atau mengganti jenjang mematikan mode gabungan |

Berkas: `index.html` (logika + render), `tests/alokasi-semua-kelas.test.mjs` (baru, 9 uji),
`tests/ekstrak.mjs` (pemuat fungsi dari `index.html`).

## v2.5.0 — Rombel otomatis & kalender multi-kelas

- Grid jadwal disimpan (`alokasi[sem].gridJadwal`) sehingga rombel kelas lain bisa
  dibuat tanpa mengunggah ulang PDF (`alokasiSinkronRombel`).
- Kalender menandai hari mengajar kelas lain (indigo muda) + legenda warna lengkap.
- `konfirmasiKelasBaru` + opsi "Buat rombel kelas lain yang diajar" di panel konfirmasi.

## v2.4.0 — Alokasi Waktu: satu dokumen unggah, libur otomatis

- Satu tombol unggah untuk Kalender Pendidikan dan Jadwal Pelajaran; jenis dokumen
  dikenali otomatis (`alokasiUnggahDok`, `gabungKonfirmasi`, `alokasiPanelUnggah`).
- Isian libur manual dihapus (`alokasiTambahLibur`, `alokasiUbahLibur`,
  `konfirmasiSetTambahan`); libur hanya terbaca dari kalender pendidikan.
- Pembaca PDF tahan token pdf.js: pemecah token multi-kata (`pdfTokenKata`),
  perapat kata kembar (`pdfTeksRapat`), penjaga tahun ganda (`pdfRentang`).

## v2.3.0 — Pemulihan data & label cadangan

- Label Drive di header jujur terhadap `driveSync.lastSync` / `lastError`
  (`Tersimpan di Drive • jam`, `Belum pernah backup`, `Cadangan Drive gagal`,
  `Mode Lokal`). Sebelumnya selalu "Terhubung" asal URL Apps Script terisi.
- Modal Drive: peringatan bila belum ada cadangan + tautan berkas cadangan.

## Keamanan

- `Code.gs` dan `supabase/01_skema.sql` **tidak pernah** disalin ke `dist/`.
  `scripts/build-static.mjs` menolak arsip unduhan yang memuat keduanya.
- Semua teks dari PDF/berkas pengguna diloloskan lewat `escEd` sebelum masuk HTML
  (termasuk `title` sel kalender).

## Pekerjaan server yang belum terpasang

Reset sandbox berulang menghapus patch server; `Code.gs` dan `supabase/01_skema.sql`
di arsip ini masih versi asli dari zip yang dikirim pemilik proyek. Yang belum ada:

- `Code.gs`: `clampFutureTs_` (pemangkas cap waktu masa depan), indeks revisi
  `sync_index.json` + aksi `getSpaceStamp`, `serverTime` di `jsonResponse`,
  penolakan kiriman siswa tanpa nama, penyaringan PIN pada `bersihkanUntukSiswa_`.
- `supabase/01_skema.sql`: `pangkas_ts`, tabel `kelas_revisi` + pemicu `bump_revisi`
  (sumber realtime), `jarak_nama` pengganti ekstensi `fuzzystrmatch`.

Tanpa patch itu aplikasi tetap berjalan: gerbang revisi klien turun ke penarikan
penuh berkala, dan realtime Supabase belum aktif.

## Temuan audit yang belum ditutup

F-01 (`loadTeacherDriveBackup`, `adminSync`, `redeemToken` tanpa pemeriksaan identitas),
F-03 (kunci jawaban `ans` masih dikirim ke peramban siswa), F-04 (pembatasan percobaan
login siswa bisa dilewati), F-07 (nama siswa dirender tanpa pelolosan di beberapa titik),
F-08 (sesi guru Supabase diturunkan dari PIN 4 digit).
