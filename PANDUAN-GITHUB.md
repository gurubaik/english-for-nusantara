# Panduan Deploy English For Nusantara ke GitHub Pages

Arsip siap-upload ini berisi situs statis `English For Nusantara`:
`index.html` (portal guru, siswa, admin), `belajar.html` (materi interaktif,
dibuka di iframe oleh `index.html`), gambar, adapter Supabase, dan templat Excel.

## 1. Isi arsip siap-upload (tanpa kode server)

| Berkas | Keterangan |
|---|---|
| `index.html` | aplikasi utama (CSS + JS inline) |
| `belajar.html` | materi belajar interaktif |
| `banner.png`, `og-image.jpg` | aset |
| `supabase-adapter.js`, `supabase-config.js` | integrasi Supabase (boleh kosong = pakai Apps Script) |
| `Template_Perhitungan_Nilai.xlsx` | templat unduhan |
| `.nojekyll` | mematikan Jekyll agar berkas disajikan apa adanya |
| `PANDUAN-GITHUB.md`, `PANDUAN-SUPABASE.txt`, `DEPLOY.md` | panduan |

`Code.gs` (server Apps Script) dan `supabase/01_skema.sql` (skema database)
**tidak** disertakan. Keduanya ada di arsip `...-lengkap-...zip` dan di
workspace proyek.

## 2. Langkah unggah

1. Buat repo publik baru, mis. `english-for-nusantara`.
2. Ekstrak arsip, lalu **Add file > Upload files**, seret semua berkas hasil
   ekstrak ke akar repo. Pastikan `.nojekyll` ikut (di Linux/macOS tekan Ctrl+H
   agar berkas tersembunyi terlihat).
3. **Settings > Pages**: Source **Deploy from a branch**, Branch **main**,
   folder **/ (root)**, klik **Save**.
4. Tunggu 1-3 menit, URL menjadi `https://<nama-user>.github.io/<nama-repo>/`.

Semua `src`/`href` di kedua halaman bersifat relatif, jadi aman di subpath
`/<nama-repo>/`.

## 3. Bila memakai varian `-jekyll-`

Varian ini memuat `Code.gs` dan `supabase/` **plus** `_config.yml`
(`exclude: Code.gs, supabase, DEPLOY.md, ...`) dan **tanpa** `.nojekyll`.
Hasilnya kode server tetap ada di repo (terlihat di tab Files, ikut `git clone`)
tetapi tidak terbit di situs: `https://<user>.github.io/<repo>/Code.gs` -> 404.

Jangan sekali-kali mengunggah `Code.gs` ke repo yang memakai `.nojekyll`, karena
GitHub Pages menyajikan setiap berkas di root repo dan `Code.gs` akan dapat
diunduh siapa pun.

## 4. Supabase (opsional)

Isi `supabase-config.js`:

```js
window.EFN_SB = {
  url: 'https://<project-ref>.supabase.co',
  anonKey: 'sb_publishable_...'   // kunci publik, aman disebar
};
```

Lalu jalankan `supabase/01_skema.sql` di Supabase > SQL Editor. Tanpa itu
aplikasi tetap jalan lewat Apps Script dan lencana di halaman login menampilkan
`Supabase: Skema belum dijalankan`. Lihat `PANDUAN-SUPABASE.txt` untuk detail.

## 5. Keterangan fitur Alokasi Waktu (unggah PDF)

Menu Alokasi Waktu hanya meminta **dua dokumen**: Kalender Pendidikan dan
Jadwal Pelajaran (satu panel unggah berisi dua slot). Keduanya membentuk
keterangan (tanggal semester, libur, agenda, hari mengajar, jumlah pertemuan dan
JP) yang dipakai modul **Prota** dan **Promes**. Panel
**"0. Keterangan hasil baca PDF"** menampilkan hasil baca sebelum data
diterapkan, dan panel "Siap dipakai" menunjukkan apa yang masih kurang.

Pembaca PDF mengenali dua gaya dokumen:

- **Kalender Pendidikan** (tabel `Tanggal | Kegiatan`): membaca seluruh baris
  agenda, rentang tanggal gaya Indonesia (`2-3 Juli 2026`,
  `15-17, 20-21 Juli 2026`, `3 s.d 31 Agustus 2026`,
  `26 Juli - 01 Agustus 2026`, `30 November - 11 Desember 2026`,
  `28 Desember 2026 - 8 Januari 2027`), mengelompokkan jenis (libur, tanpa KBM,
  asesmen, kegiatan), dan memisahkan semester 1 / 2 dari "Hari pertama masuk
  sekolah".
- **Jadwal Pelajaran** bergaya kolom kelas (`7.A` .. `9.G`): membaca grid jam x
  kelas, kode guru (termasuk kode penugasan ganda `12,2`), tabel daftar guru
  (`No | Nama guru | Mata pelajaran | WK`), dan blok catatan `NB`.

Kelas pada grid dipetakan ke rombel dengan nama yang dinormalkan
(`7.A` = `7-A` = `Kelas 7 A`).

## 6. Perbarui situs

Unggah ulang `index.html` dan `belajar.html` yang baru (Add file > Upload files,
timpa berkas lama). Tidak perlu mengubah pengaturan Pages.
