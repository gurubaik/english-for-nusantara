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

## Alokasi Waktu

Satu panel unggah untuk dua dokumen (Kalender Pendidikan + Jadwal Pelajaran); jenis dokumen
dikenali otomatis, libur terbaca otomatis dari kalender, dan rombel kelas lain yang diajar
dibuat otomatis (opsi default aktif) agar jurnal memuat semua hari mengajar. Legenda warna
kalender tampil di bawah kalender. Kotak indigo muda menandai hari mengajar kelas lain yang juga
Anda ajar. Grid jadwal disimpan setelah Terapkan, jadi rombel kelas lain dibuat otomatis saat
modul dibuka - tidak perlu mengunggah ulang (untuk data lama: unggah jadwal sekali lagi).
