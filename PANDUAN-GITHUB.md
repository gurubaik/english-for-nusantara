# Panduan Deploy English For Nusantara ke GitHub Pages

Arsip ini berisi situs statis siap saji. Semua berkas berada di **akar zip**, jadi
begitu diekstrak, isi folder hasil ekstrak = akar situs (root repo).

## Isi arsip

| Berkas | Fungsi |
|---|---|
| `index.html` | Aplikasi utama (portal guru, siswa, admin). CSS dan JS menyatu di dalamnya. |
| `belajar.html` | Materi belajar interaktif. Dibuka oleh `index.html` lewat iframe dan tautan. |
| `banner.png` | Gambar pratinjau tautan (Open Graph) dan latar beranda. |
| `og-image.jpg` | Gambar pratinjau saat tautan dibagikan di WhatsApp/media sosial. |
| `supabase-adapter.js` | Jembatan Supabase: realtime antar perangkat + fallback ke Apps Script. |
| `supabase-config.js` | Kunci publik sudah diisi; `url` masih kosong. Isi `url` dengan Project URL (`https://<project-ref>.supabase.co`) - kunci `sb_publishable_...` tidak memuat nama proyek. |
| `Template_Perhitungan_Nilai.xlsx` | Templat Excel yang ditautkan dari menu rekap nilai. |
| `PANDUAN-SUPABASE.txt` | Langkah pasang Supabase + penjelasan realtime. |
| `.nojekyll` | Menonaktifkan pemrosesan Jekyll agar semua berkas tersaji apa adanya. |
| `PANDUAN-GITHUB.md` | Berkas ini. |

Catatan: `supabase/01_skema.sql` juga **tidak disertakan** di arsip ini. Skema itu
hanya untuk dijalankan sekali di Supabase > SQL Editor, dan isinya (fungsi RPC,
atau aturan RLS) akan bisa diunduh publik bila ikut diunggah ke repo. Ambil dari
arsip `english-for-nusantara-backup-*.zip` atau dari panel berkas proyek.

Catatan: `Code.gs` **tidak disertakan** di arsip ini. Itu kode server Google Apps
Script, bukan berkas situs. Kalau diletakkan di root repo, GitHub Pages akan
menyajikannya di `https://<user>.github.io/<repo>/Code.gs` sehingga logika server
dan nama sumber data bisa dibaca publik. Simpan `Code.gs` hanya di Apps Script
(ada di arsip `english-for-nusantara-backup-*.zip`).

## Cara 1 - unggah lewat situs GitHub (paling cepat)

1. Buat repositori baru, misalnya `english-for-nusantara`, status **Public**.
2. Ekstrak zip ini ke satu folder di komputer.
3. Di halaman repo, klik **Add file > Upload files**.
4. Seret **semua berkas hasil ekstrak** (bukan foldernya) ke area unggah. Pastikan
   `.nojekyll` ikut terbawa. Di Linux/macOS aktifkan tampilan berkas tersembunyi
   (Ctrl+H) agar `.nojekyll` terlihat.
5. Tulis pesan commit, lalu **Commit changes**.
6. Buka **Settings > Pages**. Bagian **Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)**
   - klik **Save**.
7. Tunggu 1-3 menit. URL situs muncul di bagian atas halaman Pages:
   `https://<nama-user>.github.io/<nama-repo>/`

## Cara 2 - lewat Git di komputer

```bash
cd folder-hasil-ekstrak
git init -b main
git add .
git add -f .nojekyll
git commit -m "Deploy English For Nusantara"
git remote add origin https://github.com/<nama-user>/<nama-repo>.git
git push -u origin main
```

Lalu aktifkan Pages seperti langkah 6 di atas.

## Setelah terbit - yang perlu dicek

1. Buka `https://<nama-user>.github.io/<nama-repo>/` lalu masuk sebagai guru.
2. Buka `https://<nama-user>.github.io/<nama-repo>/belajar.html` untuk memastikan
   materi interaktif termuat (path di aplikasi semuanya relatif, jadi aman di
   subfolder repo).
3. Data aplikasi **tidak** tersimpan di GitHub. Semua data tetap dikirim ke URL
   Apps Script yang tertanam di `index.html`, jadi tidak ada data siswa di repo
   publik. Jangan pernah menaruh data siswa di repo ini.

## Sinkronisasi dengan Apps Script

`index.html` memanggil URL Apps Script (`/exec`) yang sudah tertanam sebagai
`DEFAULT_GAS_URL`. Bila URL deployment berubah, ubah nilai itu di dalam
`index.html` (cari `DEFAULT_GAS_URL`) atau isi lewat menu pengaturan aplikasi.

Perbaikan sisi server hanya aktif setelah `Code.gs` di-deploy ulang di Apps Script:
tempel seluruh isi `Code.gs`, **Simpan**, lalu **Deploy > Manage deployments > Edit
> Version: New version > Deploy**. Jangan membuat deployment baru agar URL `/exec`
tidak berubah.

## Memperbarui situs

Unggah ulang berkas yang berubah, commit, lalu tunggu 1-3 menit. GitHub Pages
menyimpan cache beberapa menit; lakukan hard refresh (Ctrl+Shift+R) bila
tampilan masih versi lama.

## Realtime antar perangkat (Supabase)

Agar guru dan siswa di perangkat berbeda saling melihat perubahan dalam hitungan
detik:

1. Jalankan `supabase/01_skema.sql` (dari arsip backup) di Supabase > SQL Editor. Aman diulang.
2. Isi `supabase-config.js`: `url` = Project URL (boleh ringkas, cukup `<project-ref>`),
   `anonKey` = kunci publik (`anon public` lama atau `sb_publishable_...` baru). Urutan
   akses data: Supabase lebih dulu, Apps Script menyusul sebagai cadangan dan realtime
   tetap lewat websocket Supabase.
3. Deploy ulang `Code.gs` di Apps Script (lihat bagian di atas).

Bila `supabase-config.js` dibiarkan kosong, aplikasi tetap berjalan penuh lewat
Apps Script saja - hanya lebih lambat (polling revisi tiap 8-12 detik).

## Catatan keamanan

- Jangan menaruh `Code.gs`, token WhatsApp, atau data siswa di repo publik.
  GitHub Pages menyajikan setiap berkas di repo, jadi `https://<user>.github.io/<repo>/Code.gs`
  bisa diunduh siapa pun bila berkas itu ikut diunggah. Simpan `Code.gs` hanya di
  editor Apps Script; arsip lengkap cukup disimpan lokal.
- Varian arsip lengkap (isinya termasuk `Code.gs` dan `supabase/01_skema.sql`):
  bila tetap ingin keduanya ada di repo, hapus `.nojekyll` lalu tambahkan
  `_config.yml` berisi `exclude: [Code.gs, supabase]` sehingga GitHub Pages
  (mode Jekyll) tidak ikut menerbitkannya. Varian siap-pakai untuk cara ini
  tersedia sebagai arsip `...lengkap-jekyll...zip`.
- Situs statis ini tidak menyimpan kunci rahasia. Kunci `WA_API_KEY` dan token
  `WA_TOKEN` disimpan di Script Properties Apps Script, bukan di kode.
- `supabase-config.js` hanya boleh berisi kunci `anon public`. Kunci
  `service_role` membuka seluruh database tanpa RLS - jangan pernah ditaruh di
  berkas situs.
- PIN siswa tidak lagi ikut pada data kelas yang dikirim ke perangkat siswa.
