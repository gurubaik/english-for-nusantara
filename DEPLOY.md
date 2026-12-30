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

## Server

- `Code.gs` -> tempel di Apps Script, lalu Deploy > Manage deployments > Edit > Version: New version > Deploy.
- `supabase/01_skema.sql` -> SQL Editor Supabase (aman dijalankan berulang).
- `Code.gs` dan `01_skema.sql` TIDAK boleh diunggah ke repo/situs publik.
