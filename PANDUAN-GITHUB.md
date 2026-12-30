# Panduan Deploy ke GitHub Pages

## Isi arsip siap-upload

`index.html`, `belajar.html`, `banner.png`, `og-image.jpg`, `supabase-adapter.js`,
`supabase-config.js`, `Template_Perhitungan_Nilai.xlsx`, `.nojekyll`, `PANDUAN-GITHUB.md`,
`PANDUAN-SUPABASE.txt`, `DEPLOY.md`.

Arsip ini TIDAK memuat `Code.gs` maupun `supabase/01_skema.sql`: keduanya kode server dan
skema database, dan GitHub Pages menyajikan semua berkas di akar repo ke publik.

## Langkah

1. Buat repositori publik baru.
2. Ekstrak arsip, unggah SEMUA berkasnya ke akar repo (pastikan `.nojekyll` ikut; berkas titik
   perlu ditampilkan dulu di Windows/macOS).
3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. Tunggu 1-3 menit: `https://<user>.github.io/<repo>/`.

## Konfigurasi Supabase

`supabase-config.js` sudah berisi `url` dan `anonKey` (kunci publishable). Jangan pernah
mengganti isinya dengan kunci rahasia (`sb_secret_...`).

## Memulihkan data kelas

Tidak perlu berkas JSON manual. Cadangan otomatis ada di Google Drive (folder
`English_For_Nusantara_Database_Permanen`, berkas `teacher_<email>.json`) dan di Google Sheets.

Buka portal guru > klik tombol Drive di kanan atas > modal "Sinkronisasi Google Drive":

- `Terakhir berhasil sinkron` = bukti cadangan ada (bila kosong: tekan `Simpan ke Drive`).
- `Pulihkan dari Drive` = tarik data kelas ke perangkat ini.
- `Unduh (.json)` / `Pulihkan (.json)` = cadangan manual.
- `Lihat file backup di Google Drive` = buka berkas cadangan di Drive.

Pemulihan menggabungkan data (cap waktu `_ts` terbaru menang), jadi data lokal tidak terhapus.
Di perangkat lain, masuk dengan email dan PIN yang sama agar cadangan Drive terbaca.

Label Drive di header sekarang menyebut keadaan sebenarnya: `Tersimpan di Drive - HH.MM`,
`Cadangan Drive gagal - periksa`, atau `Belum pernah backup - tekan untuk sinkron`.

## Alokasi Waktu

Satu panel unggah untuk dua dokumen (Kalender Pendidikan + Jadwal Pelajaran); jenis dokumen
dikenali otomatis, libur terbaca otomatis dari kalender, dan rombel kelas lain yang diajar
dibuat otomatis (opsi default aktif) agar jurnal memuat semua hari mengajar. Legenda warna
kalender tampil di bawah kalender. Kotak indigo muda menandai hari mengajar kelas lain yang juga
Anda ajar. Grid jadwal disimpan setelah Terapkan, jadi rombel kelas lain dibuat otomatis saat
modul dibuka - tidak perlu mengunggah ulang (untuk data lama: unggah jadwal sekali lagi).
