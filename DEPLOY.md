# Deploy English For Nusantara

Ringkasan rilis dan cara menerbitkan.

## Berkas inti

| Berkas | Peran |
|---|---|
| `index.html` | Portal guru, siswa, admin (satu berkas, CSS + JS inline) |
| `belajar.html` | Materi belajar interaktif, dimuat dalam iframe oleh `index.html` |
| `supabase-adapter.js`, `supabase-config.js` | Jalur data Supabase (realtime) + cadangan Apps Script |
| `Code.gs` | Kode server Google Apps Script. **Jangan pernah diunggah ke repo publik** |
| `supabase/01_skema.sql` | Skema database Supabase. Dijalankan di SQL Editor, **bukan** diunggah |
| `Template_Perhitungan_Nilai.xlsx` | Templat Excel yang ditautkan dari halaman |

## Cara menerbitkan

1. Unduh `english-for-nusantara-github-pages-realtime-20261230.zip`.
2. Ekstrak, lalu timpa seluruh berkas di akar repo GitHub Pages Anda (mis. `gurubaik/english-for-nusantara`).
3. Commit. Tunggu 1-3 menit, lalu muat ulang situs dengan Ctrl+F5.

Arsip `lengkap` dan `lengkap-jekyll` memuat `Code.gs` dan `supabase/01_skema.sql`.
Keduanya **tidak** untuk repo publik: pakai `lengkap-jekyll` bila Anda tetap ingin
menyimpannya di repo (Jekyll mengecualikan keduanya lewat `_config.yml` sehingga
tidak terbit di situs).

## Warna kalender (Alokasi Waktu)

| Warna | Arti |
|---|---|
| Merah tebal `bg-red-500` | Hari Minggu |
| Merah tebal `bg-red-600` | Tanggal merah / libur nasional (kalender umum) |
| Merah muda `bg-rose-200` | Libur kalender pendidikan (dari PDF kalender sekolah) |
| Indigo lembut `bg-indigo-200` | Pertemuan Bahasa Inggris kelas yang dibuka |
| Indigo sangat lembut `bg-indigo-100` | Hari mengajar kelas lain yang Anda ajar |
| Amber `bg-amber-300` | Kegiatan tanpa KBM |
| Abu `bg-slate-200` | Sabtu tanpa jadwal sekolah |
| Putih | Hari efektif sekolah |

Urutan prioritas: Minggu, libur nasional, libur kalender pendidikan, pertemuan,
kelas lain, tanpa KBM, Sabtu, hari efektif. Libur nasional menang atas libur
kalender pendidikan bila tanggalnya sama, agar tanggal merah tetap merah tebal.

Sumber tanggal merah: array `KAL_LIBUR_2627` (sudah ada di aplikasi) yang disaring
fungsi `kalLiburNasional()` dengan pola `KAL_NASIONAL_RE`. Entri sekolah (transisi
awal tahun, prakiraan akhir semester) tidak ikut karena bukan tanggal merah umum.

## Perubahan lain yang sudah termuat

- Sinkronisasi antar perangkat: jam server (Apps Script `serverTime` dan kolom
  `waktu` Supabase) menyelaraskan cap waktu `_ts`, polling berbasis revisi
  (`getSpaceStamp`), interval guru 8 detik dan siswa 12 detik.
- Alokasi Waktu memakai dua dokumen sumber (kalender pendidikan + jadwal pelajaran)
  dalam **satu** unggahan; jenis dokumen dikenali otomatis. Tambah libur manual
  dihapus, hari libur terbaca otomatis dari kalender.
- Dropdown kelas punya pilihan **Semua Kelas**, sehingga kalender, keterangan, dan
  hasil cetak berlaku untuk semua kelas yang diajar.
- Label Drive di header jujur terhadap `lastSync` / `lastError` (tidak lagi
  selalu "Terhubung").
