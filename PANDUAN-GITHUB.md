# Panduan Deploy English For Nusantara ke GitHub Pages

Arsip ini siap unggah: seluruh berkasnya berada di akar zip, jadi hasil ekstrak = akar repo.

## Langkah (lewat web GitHub)

1. Buat repositori baru, misalnya `english-for-nusantara` (publik).
2. Ekstrak zip, lalu seret SEMUA berkas hasil ekstrak ke **Add file > Upload files**.
   Pastikan `.nojekyll` ikut (di Linux/macOS tekan Ctrl+H agar berkas tersembunyi tampil;
   di Windows: View > Tampilkan > Item tersembunyi).
3. **Settings > Pages**: Source **Deploy from a branch**, Branch **main**, folder **/ (root)**,
   klik **Save**.
4. Tunggu 1-3 menit. URL muncul: `https://<nama-user>.github.io/<nama-repo>/`

## Langkah (lewat Git)

```bash
cd english-for-nusantara
git init
git add .
git commit -m "English For Nusantara"
git branch -M main
git remote add origin https://github.com/<nama-user>/english-for-nusantara.git
git push -u origin main
```

## Isi arsip

| Berkas | Keterangan |
|---|---|
| `index.html` | Portal guru, siswa, admin (satu berkas, CSS + JS inline) |
| `belajar.html` | Materi belajar interaktif (dibuka dalam iframe oleh index.html) |
| `supabase-adapter.js` | Jembatan Supabase: realtime + jalur data utama |
| `supabase-config.js` | **Isi `url` dan `anonKey` proyek Supabase Anda di sini** |
| `banner.png`, `og-image.jpg` | Aset gambar |
| `Template_Perhitungan_Nilai.xlsx` | Templat unduhan |
| `.nojekyll` | Menonaktifkan Jekyll (aset berawalan garis bawah ikut tersaji) |
| `PANDUAN-GITHUB.md`, `PANDUAN-SUPABASE.txt`, `DEPLOY.md` | Dokumentasi |

Arsip ini **tidak** memuat `Code.gs` dan `supabase/01_skema.sql`. Kalau memerlukannya di repo,
pakai varian "lengkap" atau "lengkap-jekyll" - lihat catatan keamanan di bawah.

## Alokasi Waktu (kalender & jadwal)

Menu **Alokasi Waktu (Kalender & Jadwal)** hanya meminta DUA dokumen sumber:

1. **Kalender Pendidikan** - menghasilkan tanggal mulai/selesai semester, hari libur, agenda
   tanpa KBM, tanggal STS/ASAS, patokan rapor.
2. **Jadwal Pelajaran** - menghasilkan hari mengajar dan JP tiap kelas, kode guru Bahasa Inggris.

Keduanya boleh satu PDF yang sama atau dua berkas terpisah; hasil baca digabung sehingga
mengunggah salah satu tidak menghapus yang lain. Setelah diterapkan, keduanya membentuk
**keterangan**, dan keterangan itulah yang dipakai **Prota** dan **Promes**.

Panel "0. Keterangan hasil baca PDF" menampilkan judul dokumen, ringkasan (jumlah agenda,
kelas, kode guru), daftar catatan NB, dan tabel kode guru.

### Pembaca PDF menyesuaikan bentuk token pdf.js

Token `getTextContent()` pdf.js sering berupa beberapa kata dalam satu token (`"2-3 Juli"`,
`"Juli 2026"`) dan menggambar teks yang sama dua kali dengan pengelompokan berbeda. Pembaca
menormalkan token lebih dulu (`pdfTokenKata`, `pdfTeksRapat`) sebelum mengenali tanggal dan
kolom, sehingga PDF Excel/LibreOffice seperti contoh tidak lagi ditolak dengan pesan
"teks tidak dikenali". Tahun 4 digit tidak lagi dibaca sebagai tanggal, dan rentang yang hanya
menyebut bulan berakhir di hari terakhir bulan itu.

Uji regresinya memakai token pdf.js asli: `tests/alokasi-pdf.test.mjs` (13 uji).

## Realtime antarperangkat

Urutan akses data: **Supabase lebih dulu**, Apps Script menyusul sebagai cadangan.

- Siswa: RPC `siswa_masuk` / `siswa_tarik` / `siswa_kirim`, lalu mendengarkan tabel
  `kelas_revisi` (hanya nomor revisi) untuk tahu kapan harus menarik data.
- Guru: RPC `guru_simpan` / `guru_tarik` + langganan realtime `siswa` dan `kelas_revisi`.
- Bila Supabase gagal/mati, aplikasi otomatis memakai Apps Script dengan gerbang revisi
  (`getSpaceStamp`) dan penarikan berkala 8-12 detik.
- Cap waktu perubahan diselaraskan ke jam server dan dipangkas bila melebihi 2 menit di depan,
  sehingga jam perangkat yang berbeda tidak membuat data saling mengunci.

Lencana status ada di halaman login (`Supabase: Terhubung` / `Skema belum dijalankan` /
`Tidak Aktif`), baris `Supabase: jalur akses` ada di panel Admin > Cek Status Sistem, dan
pemeriksaan lengkap lewat konsol: `await efnCekSupabase()`.

## Catatan keamanan

- `supabase-config.js` hanya boleh memuat kunci **publik** (`sb_publishable_...` atau anon key).
  Jangan pernah menaruh `sb_secret_...` / `service_role` di sana: kunci itu melewati seluruh
  aturan RLS dan berkas ini tersaji publik.
- `Code.gs` dan `supabase/01_skema.sql` **tidak boleh** diunggah ke repo publik. GitHub Pages
  menyajikan setiap berkas di root repo; kalau keduanya ada di sana, siapa pun bisa mengunduh
  daftar aksi API, aturan penggabungan nilai, dan struktur RLS.
- Untuk menyimpan `Code.gs` di repo tanpa menerbitkannya, pakai varian **lengkap-jekyll**:
  ia memuat `_config.yml` dengan `exclude: [Code.gs, supabase, DEPLOY.md]` dan tanpa `.nojekyll`,
  sehingga berkas tetap ada di repo tetapi tidak terbit di situs.
- `Code.gs` di-deploy ulang di Apps Script (Deploy > Manage deployments > Edit > Version:
  New version > Deploy) agar perubahan server aktif. Jangan membuat deployment baru supaya
  URL `/exec` tidak berubah.
