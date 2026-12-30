# DEPLOY.md - English For Nusantara

## Isi proyek

| Berkas | Peran |
|---|---|
| `index.html` | aplikasi utama: portal guru, siswa, admin (CSS + JS inline) |
| `belajar.html` | materi belajar interaktif, dibuka di iframe oleh `index.html` |
| `Code.gs` | backend Google Apps Script (sinkronisasi, cadangan Drive, WhatsApp) |
| `supabase/01_skema.sql` | skema database + fungsi RPC + aturan RLS Supabase |
| `supabase-adapter.js` | jalur data Supabase lebih dulu, Apps Script sebagai cadangan |
| `supabase-config.js` | url + kunci publik Supabase |
| `scripts/build-static.mjs` | build statis ke `dist/` |
| `tests/` | uji otomatis (`npm test`) |

## Perintah

```
npm test        # uji otomatis
npm run build   # validasi sumber lalu salin ke dist/
```

`dist/` hanya memuat berkas publik: kedua HTML, aset, adapter, konfigurasi
Supabase, templat Excel. `Code.gs` dan `supabase/01_skema.sql` **tidak** pernah
disalin ke `dist/`.

## Urutan akses data

1. **Supabase** lebih dulu (RPC + Realtime) untuk data kelas dan hasil siswa.
2. **Apps Script** menyusul sebagai cadangan bila Supabase mati, belum
   dikonfigurasi, atau skemanya belum dijalankan.

Satu pengecualian: jawaban `TERKUNCI` (batas percobaan login siswa) tidak
diteruskan ke Apps Script, supaya batas percobaan Supabase tidak jadi sia-sia.

## Sinkronisasi antar perangkat

- Cap waktu perubahan (`_ts`) memakai jam server (dari `serverTime` Apps Script
  atau kolom `waktu` Supabase), bukan `Date.now()` perangkat.
- Perubahan cap waktu dari perangkat yang jamnya maju dipangkas ke waktu server.
- Perubahan dideteksi lewat nomor revisi (`sync_index.json` di Apps Script,
  tabel `kelas_revisi` di Supabase) sebelum menarik data penuh.

## Alokasi Waktu (kalender & jadwal)

Sumber data hanya dua dokumen: **Kalender Pendidikan** dan **Jadwal Pelajaran**.
Keduanya diunggah dari satu panel "0. Unggah Kalender Pendidikan & Jadwal
Pelajaran". Hasil baca keduanya digabung ke satu paket konfirmasi, jadi
mengunggah yang satu tidak menghapus yang lain.

Dari keduanya dibentuk **keterangan** (tanggal semester, libur, agenda, hari
mengajar per rombel, jumlah pertemuan dan JP). Keterangan itulah yang dibaca
modul **Prota** dan **Promes** lewat `keteranganAktif()`; panel "Siap dipakai"
di menu Alokasi Waktu menyebut apa yang masih kurang dan punya tombol pintasan
ke Prota/Promes.

Uji regresi: `tests/alokasi-pdf.test.mjs` (pembaca PDF) dan
`tests/alokasi-dokumen.test.mjs` (penggabungan dua dokumen, penerapan tidak
saling menghapus, keterangan -> Prota/Promes). Fixture koordinat PDF asli ada di
`tests/fixtures/`.

## Langkah manual setelah mengubah kode server

1. Tempel `Code.gs` di editor Apps Script, lalu
   **Deploy > Manage deployments > Edit > Version: New version > Deploy**
   (jangan membuat deployment baru agar URL `/exec` tetap sama).
2. Bila skema Supabase berubah: jalankan `supabase/01_skema.sql` di SQL Editor
   (aman diulang), lalu pastikan **Database > Publications > `supabase_realtime`**
   memuat `kelas` dan `kelas_revisi`.

## Keamanan

- `WA_TOKEN`, `WA_API_KEY`, `ADMIN_KEY` disimpan di Script Properties, bukan di
  kode.
- `sb_publishable_...` adalah kunci publik; keamanan bergantung pada RLS. Jangan
  pernah menaruh `sb_secret_...` / `service_role` di `supabase-config.js`.
- Jangan mengunggah `Code.gs` atau `supabase/01_skema.sql` ke repo yang memakai
  `.nojekyll` (GitHub Pages akan menyajikannya ke publik). Gunakan varian
  `-jekyll-` bila keduanya ingin tetap ada di repo.
