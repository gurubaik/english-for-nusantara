# Panduan Deploy English For Nusantara ke GitHub Pages

## 1. Isi arsip

`siap-upload` (tanpa kode server) berisi berkas di akar arsip, sehingga hasil
ekstrak langsung menjadi akar repo:

| Berkas | Keterangan |
|---|---|
| `index.html` | Porta guru, siswa, admin |
| `belajar.html` | Materi belajar interaktif (iframe) |
| `banner.png`, `og-image.jpg` | Aset gambar |
| `supabase-adapter.js`, `supabase-config.js` | Jalur Supabase (realtime) + cadangan Apps Script |
| `Template_Perhitungan_Nilai.xlsx` | Templat Excel |
| `.nojekyll` | Menyajikan seluruh berkas apa adanya |
| `PANDUAN-GITHUB.md`, `PANDUAN-SUPABASE.txt`, `DEPLOY.md` | Dokumentasi |

Arsip `lengkap` menambah `Code.gs` dan `supabase/01_skema.sql`. Jangan unggah
keduanya ke repo publik: GitHub Pages menyajikan setiap berkas di akar repo.

## 2. Langkah unggah

1. Ekstrak zip.
2. Unggah ke akar repo (Add file > Upload files). Pastikan `.nojekyll` ikut
   (di Linux/macOS tekan Ctrl+H agar berkas tersembunyi tampil).
3. Settings > Pages: Source **Deploy from a branch**, Branch **main**,
   folder **/ (root)**, Save.
4. Tunggu 1-3 menit, buka `https://<nama-user>.github.io/<nama-repo>/`.

## 3. Alokasi Waktu: kalender dan jadwal

Sumber data hanya dua: **Kalender Pendidikan** dan **Jadwal Pelajaran**.

- Panel "0. Unggah Kalender Pendidikan & Jadwal Pelajaran" memuat **satu** tombol
  unggah. Jenis dokumen dikenali otomatis (ada agenda = kalender, ada grid = jadwal),
  dan satu PDF boleh memuat keduanya.
- Mengunggah salah satu tidak menghapus hasil yang lain.
- Hari libur terbaca otomatis dari kalender; tidak ada lagi isian libur manual.
- Setelah diterapkan, terbentuk keterangan (tanggal semester, libur, agenda, asesmen,
  hari mengajar dan JP tiap kelas) yang dipakai Prota dan Promes.
- Kelas yang diajar tapi belum punya rombel dibuat otomatis (bisa dimatikan).

### Mode Semua Kelas

Dropdown kelas di kanan atas dan "Tinjau Rombel" berisi `Semua Kelas (N)`.
Di mode itu kalender, keterangan harian, bagian hasil, dan hasil cetak memuat
seluruh kelas yang Anda ajar. Pilih satu kelas untuk kembali per kelas.

## 4. Warna kalender

| Warna | Arti |
|---|---|
| Merah tebal | Hari Minggu |
| Merah tebal | Tanggal merah / libur nasional (kalender umum) |
| Merah muda | Libur kalender pendidikan |
| Indigo lembut | Pertemuan Bahasa Inggris |
| Indigo sangat lembut | Hari mengajar kelas lain yang Anda ajar |
| Amber | Kegiatan tanpa KBM |
| Abu | Sabtu tanpa jadwal sekolah |
| Putih | Hari efektif sekolah |

## 5. Memulihkan data kelas

1. Perangkat yang sama: data ada di `localStorage` kunci `efn_master_permanent`.
2. Lintas perangkat: masuk dengan email dan PIN guru yang sama, lalu tombol Drive
   di header > **Pulihkan dari Drive**. Pemulihan menggabung, tidak menimpa data
   yang lebih baru.
3. Langsung dari Drive: folder `English_For_Nusantara_Database_Permanen`, berkas
   `teacher_<email>.json` (huruf kecil, selain a-z0-9 jadi `_`).
4. Google Sheets di folder yang sama: `Data_Guru`, `Data_Siswa_Nilai`, `Data_Materi_Soal`,
   dan tab rekap `Nilai_Guru`.

Label Drive di header sekarang jujur: `Tersimpan di Drive • HH.MM` bila pernah
berhasil, `Belum pernah backup — tekan untuk sinkron` bila belum, dan
`Cadangan Drive gagal — periksa` bila gagal.

## 6. Supabase (realtime)

1. Jalankan `supabase/01_skema.sql` di Supabase > SQL Editor.
2. Periksa Database > Publications > `supabase_realtime` memuat `kelas` dan `kelas_revisi`.
3. Isi `supabase-config.js`: `url` (https://<ref>.supabase.co) dan `anonKey`
   (kunci `sb_publishable_...`). Jangan pernah memakai kunci `sb_secret_...` di
   berkas ini karena berkas ini tersaji publik.
4. Urutan akses: Supabase lebih dulu, Apps Script menyusul sebagai cadangan.

## 7. Uji

```
npm test     # uji warna kalender, pembaca PDF, struktur unggah
npm run build
```
