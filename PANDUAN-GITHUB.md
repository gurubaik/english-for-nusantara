# English For Nusantara — Aplikasi Pembelajaran & Administrasi Audit

Aplikasi statis satu folder: `index.html` (portal guru/siswa/admin) + `belajar.html` (materi interaktif),
backend Google Apps Script (`Code.gs`) dan Supabase (opsional, mempercepat sinkronisasi realtime).

## 1. Isi arsip ini

| Berkas | Keterangan |
|---|---|
| index.html | Aplikasi utama (CSS + JS inline) |
| belajar.html | Materi belajar interaktif (dibuka di iframe) |
| supabase-adapter.js, supabase-config.js | Jembatan Supabase; kosongkan url/anonKey = jalur Apps Script |
| banner.png, og-image.jpg | Aset gambar |
| Template_Perhitungan_Nilai.xlsx | Templat unduhan |
| .nojekyll | Penanda agar GitHub Pages tidak memproses Jekyll |

## 2. Unggah ke GitHub Pages

1. Buat repositori publik baru (mis. `english-for-nusantara`).
2. Ekstrak zip ini, lalu unggah SEMUA isi ke akar repo (Add file > Upload files).
3. Settings > Pages > Source: **Deploy from a branch**, Branch **main**, folder **/ (root)**, Save.
4. Tunggu 1–3 menit: `https://<user>.github.io/<repo>/`.

## 3. Alokasi Waktu: satu unggahan, libur otomatis

Modul **Alokasi Waktu (Kalender & Jadwal)** hanya meminta dua dokumen sumber pada SATU tombol unggah:

- **Kalender Pendidikan** → tanggal mulai/selesai semester, hari libur, agenda tanpa KBM, tanggal STS/SAS.
- **Jadwal Pelajaran** → hari mengajar & JP tiap kelas, kode guru Bahasa Inggris.

Jenis dokumen dikenali otomatis dari hasil baca; satu PDF boleh memuat keduanya. Hasil keduanya
**digabung** (mengunggah jadwal tidak menghapus agenda kalender, dan sebaliknya), lalu membentuk
**keterangan** yang dipakai Prota dan Promes.

**Hari libur tidak lagi diisi manual.** Daftar libur diturunkan otomatis dari kalender pendidikan
(tombol Hapus per baris tetap ada untuk membuang tanggal yang tidak dipakai).

## 4. Warna kalender

| Warna | Arti |
|---|---|
| Merah tebal (`bg-red-500`) | Hari Minggu |
| Merah tua (`bg-red-700`) | Libur kalender pendidikan |
| Merah (`bg-red-600`) | Tanggal merah / libur nasional (kalender umum) |
| Indigo lembut (`bg-indigo-200`) | Pertemuan Bahasa Inggris (rombel aktif / semua kelas) |
| Indigo sangat lembut (`bg-indigo-100`) | Hari mengajar kelas lain yang Anda ajar |
| Amber | Kegiatan tanpa KBM |
| Abu-abu | Sabtu tanpa jadwal sekolah |
| Putih | Hari efektif sekolah |

Tanggal merah nasional diambil dari daftar libur bawaan (`KAL_LIBUR_2627`) lewat `kalLiburNasional()`,
jadi hari seperti 17 Agustus, 25 Desember, dan 1 Januari tetap merah walau tidak tercatat "libur" di PDF.

## 5. Mode "Semua Kelas"

Dropdown kelas di kanan atas dan dropdown "Tinjau Rombel" di modul Alokasi Waktu punya opsi
**Semua Kelas (N)**. Saat aktif, kalender, keterangan harian, tabel hasil, dan hasil cetak
berlaku untuk semua kelas yang Anda ajar (bukan per kelas).

## 6. Realtime

`supabase-config.js` sudah berisi Project URL + kunci publishable. Realtime aktif setelah
`supabase/01_skema.sql` dijalankan di Supabase SQL Editor (tabel `kelas_revisi` + publikasi realtime).
Bila Supabase gagal, aplikasi otomatis kembali ke Apps Script (polling 8–12 detik).

## 7. Uji

```
npm test      # uji regresi (parser PDF, warna kalender, ambang sinkron)
npm run build # validasi index.html + belajar.html lalu salin ke dist/
```

## 8. Catatan keamanan

`Code.gs` dan `supabase/01_skema.sql` adalah kode server: **jangan** diunggah ke repo publik.
GitHub Pages menyajikan setiap berkas di root repo, sehingga kode server bisa diunduh siapa pun.
Skrip build menolak arsip unduhan yang memuat keduanya.
