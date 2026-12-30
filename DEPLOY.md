# Deploy English For Nusantara

Aplikasi terdiri atas dua halaman mandiri (`index.html`, `belajar.html`) + adapter Supabase,
dengan backend Google Apps Script (`Code.gs`) dan database Supabase (opsional).

## Alokasi Waktu (Kalender & Jadwal)

Sumber data hanya DUA dokumen, diunggah lewat satu panel:

1. **Kalender Pendidikan** -> tanggal mulai/selesai semester, hari libur, agenda tanpa KBM, tanggal STS & SAS.
2. **Jadwal Pelajaran** -> hari mengajar & JP tiap kelas, kode guru Bahasa Inggris.

Jenis dokumen dikenali otomatis dari hasil baca, jadi tidak ada pilihan jenis yang perlu diisi.
Keduanya menghasilkan **keterangan** yang dipakai Prota dan Promes (`keteranganAktif`).

### Hari libur otomatis

Daftar libur diturunkan dari agenda kalender (`jenis = libur`). Tidak ada lagi isian
"tambah libur" manual; tabel libur hanya bisa dibersihkan per baris (tombol Hapus).

### Rombel untuk kelas lain yang diajar

Jadwal memuat semua kelas yang diajar guru (mis. kode 10 mengajar 9.B-9.G). Bila kelas itu
belum punya rombel di aplikasi, hari mengajarnya tidak terbaca dan jurnal hanya berisi hari
milik rombel yang kebetulan sudah ada (mis. hanya Rabu-Kamis). Panel konfirmasi kini
menyediakan opsi (default AKTIF) **"Buat rombel kelas lain yang diajar"**; rombel baru dibuat
di jenjang yang diizinkan dan langsung diisi hari mengajar dari jadwal.

### Keterangan warna kalender

Legenda lengkap tampil di bawah kalender: pertemuan Bahasa Inggris (indigo), kegiatan tanpa
KBM (amber), libur (rose), Minggu/Sabtu tanpa jadwal (slate), hari efektif sekolah (putih),
ditambah baris "Hari mengajar <rombel>" (Senin-Minggu dicek).

Kotak indigo muda (bg-indigo-200) = hari mengajar kelas LAIN yang juga Anda ajar, sehingga
kalender tidak terkesan hanya memuat dua hari saat rombel aktif hanya satu kelas. Daftar
kelas lain diambil dari grid jadwal.

### Grid jadwal disimpan

Grid jadwal kini disimpan di data semester (`alokasi[sem].gridJadwal`, hanya kode/jam/sub).
Efeknya: rombel kelas lain yang diajar dibuat otomatis saat modul Alokasi Waktu dibuka
(`alokasiSinkronRombel`, idempoten) - guru TIDAK perlu mengunggah ulang jadwal. Untuk data
lama yang belum punya `gridJadwal`, unggah sekali lagi berkas jadwal lalu tekan Terapkan.

## Memulihkan data kelas (bila belum pernah mengunduh .json)

Data kelas TIDAK memerlukan berkas JSON manual. Ada tiga lapis salinan:

1. Peramban perangkat ini: `localStorage` kunci `efn_master_permanent`. Jangan hapus data situs
   dan jangan pakai mode penyamaran.
2. Google Drive, otomatis: folder `English_For_Nusantara_Database_Permanen`, berkas
   `teacher_<email>.json` (email dengan semua karakter selain a-z0-9 diganti `_`). Ditulis oleh
   aksi `syncTeacherDriveBackup` setiap data berubah, saat keluar, saat tab disembunyikan, dan
   diulang otomatis bila gagal (4 percobaan, jeda 15 detik x percobaan).
3. Google Sheets di folder yang sama: tab `Data_Guru`, `Data_Siswa_Nilai`, `Data_Materi_Soal`,
   ditambah tab rekap `Nilai_Guru` (kolom UH per TP, STS, ASAS, Remedial, Katrol, Nilai Akhir).

Cara memulihkan:

- Perangkat lain: masuk sebagai guru dengan **email dan PIN yang sama** (nama berkas cadangan
  memakai email, jadi email harus sama persis).
- Di header portal guru klik tombol Drive, lalu pada modal "Sinkronisasi Google Drive":
  - `Terakhir berhasil sinkron: ...` = bukti cadangan ada. Bila belum ada, tekan `Simpan ke Drive`.
  - `Lihat file backup di Google Drive` membuka berkas JSON cadangan.
  - `Pulihkan dari Drive` menarik cadangan dari Drive; `Unduh (.json)` / `Pulihkan (.json)`
    untuk berkas manual.
- Pemulihan MENGGABUNG, tidak menimpa: `mergeStudentRecords` memilih nilai dengan cap waktu `_ts`
  paling baru, jadi data lokal yang lebih baru tidak hilang.
- Label Drive di header kini jujur: `Tersimpan di Drive • HH.MM`, `Cadangan Drive gagal - periksa`,
  atau `Belum pernah backup - tekan untuk sinkron`. Sebelumnya selalu `Google Drive Terhubung`
  asal URL Apps Script terisi, sehingga belum tentu ada cadangan.

## Server

- `Code.gs` -> tempel di Apps Script, lalu Deploy > Manage deployments > Edit > Version: New version > Deploy.
- `supabase/01_skema.sql` -> SQL Editor Supabase (aman dijalankan berulang).
- `Code.gs` dan `01_skema.sql` TIDAK boleh diunggah ke repo/situs publik.
