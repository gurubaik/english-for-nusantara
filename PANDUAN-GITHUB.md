# English For Nusantara — Panduan Deploy & Pemakaian

Aplikasi: `index.html` (portal guru/siswa/admin) + `belajar.html` (materi interaktif),
didukung `Code.gs` (Google Apps Script) dan Supabase. Data kelas tersimpan di
Google Drive/Sheets dan (bila Supabase aktif) di proyek Supabase Anda.

## 1. Isi arsip

| Berkas | Keterangan |
|---|---|
| `index.html` | Aplikasi utama (CSS + JS inline) |
| `belajar.html` | Materi belajar interaktif, dibuka lewat iframe |
| `supabase-adapter.js` | Jembatan Supabase (login siswa, sinkron, realtime) |
| `supabase-config.js` | Isi `url` + `anonKey` proyek Supabase Anda |
| `banner.png`, `og-image.jpg`, `Template_Perhitungan_Nilai.xlsx` | Aset |
| `.nojekyll` | Penanda GitHub Pages (arsip "lengkap"); diganti `_config.yml` pada varian Jekyll |
| `Code.gs`, `supabase/01_skema.sql` | Hanya ada di arsip **lengkap** — jangan diunggah ke repo publik |
| `PANDUAN-SUPABASE.txt`, `DEPLOY.md`, `PANDUAN-GITHUB.md` | Dokumentasi |

## 2. Deploy ke GitHub Pages

1. Buat repo publik baru (mis. `english-for-nusantara`).
2. Ekstrak arsip, unggah seluruh isi ke **akar** repo (pastikan `.nojekyll` ikut;
   di Linux/macOS tekan Ctrl+H agar berkas tersembunyi tampil).
3. **Settings > Pages**: Source **Deploy from a branch**, Branch **main**, folder
   **/ (root)**, **Save**.
4. Tunggu 1–3 menit. Situs: `https://<nama-user>.github.io/<nama-repo>/`.

Varian **lengkap-jekyll** memakai `_config.yml` berisi `exclude: Code.gs, supabase,
DEPLOY.md`. Dengan begitu `Code.gs` tetap ada di repo (bisa di-clone) tetapi **tidak**
terbit di situs.

## 3. Backend Apps Script (Code.gs)

Tempel seluruh isi `Code.gs` di editor Apps Script, lalu
**Deploy > Manage deployments > Edit > Version: New version > Deploy**.
Jangan membuat deployment baru agar URL `/exec` tidak berubah. URL itu dibaca
aplikasi dari `DEFAULT_GAS_URL` di `index.html`.

Token WhatsApp disimpan di Script Properties (`WA_TOKEN`, `WA_API_KEY`), bukan di kode.

## 4. Supabase (opsional, untuk realtime)

1. Jalankan `supabase/01_skema.sql` di **SQL Editor** (aman diulang).
2. Isi `supabase-config.js`:
   ```js
   window.EFN_SB = {
     url: 'https://<project-ref>.supabase.co',
     anonKey: 'sb_publishable_...'
   };
   ```
   Kunci `sb_publishable_...` adalah kunci publik. **Jangan** menaruh
   `sb_secret_...` / `service_role` di berkas ini karena berkas ini tersaji publik.
3. Periksa **Database > Publications > `supabase_realtime`** harus memuat `kelas`
   dan `kelas_revisi`.
4. Urutan akses data: **Supabase lebih dulu**, Apps Script sebagai cadangan.
   Status koneksi tampil di lencana header, di **Admin > Cek Status Sistem**, dan
   lewat `await efnCekSupabase()` di konsol peramban.

## 5. Alokasi Waktu (Kalender & Jadwal)

- Cukup **dua dokumen sumber**: Kalender Pendidikan dan Jadwal Pelajaran. Keduanya
  boleh satu PDF yang sama atau dua berkas terpisah; **satu tombol unggah** saja,
  jenis dokumen dikenali otomatis.
- Hari libur terbaca otomatis dari kalender pendidikan; tidak ada isian libur manual.
- Hasil baca keduanya digabung menjadi **keterangan** (tanggal semester, libur,
  agenda, asesmen, hari & JP tiap kelas) yang dipakai **Prota** dan **Promes**.
- Rombel untuk kelas lain yang diajar guru dibuat otomatis dari jadwal tersimpan.
- **Dropdown kelas punya pilihan "Semua Kelas"** (`Semua Kelas (N)`). Saat dipilih:
  kalender menandai gabungan hari mengajar **semua kelas yang diajar**, legenda
  menampilkan rincian per kelas, tabel hasil berisi seluruh kelas, keterangan harian
  menyebut kelas mana belajar tiap tanggal, dan **hasil cetak berlaku untuk semua
  kelas** (bukan per kelas). Pilih satu kelas di dropdown untuk kembali ke tampilan
  per kelas; mengganti jenjang juga mematikan mode gabungan.
- Keterangan warna kalender: indigo tua = pertemuan kelas yang ditinjau (atau semua
  kelas saat mode gabungan), indigo muda = hari mengajar kelas lain, amber = kegiatan
  tanpa KBM, rose = libur kalender, abu = Minggu/Sabtu tanpa jadwal, putih = hari
  efektif sekolah.

## 6. Cadangan data

Header menampilkan keadaan Drive yang sebenarnya (`Tersimpan di Drive • jam`,
`Belum pernah backup`, `Cadangan Drive gagal`). Tombol Drive membuka modal untuk
**Simpan ke Drive**, **Pulihkan dari Drive**, **Unduh (.json)**, dan **Pulihkan (.json)**.
Pemulihan menggabung berdasarkan cap waktu (`_ts`), tidak menimpa data yang lebih baru.
Nama berkas cadangan: `teacher_<email>.json` di folder `English_For_Nusantara_Database_Permanen`.

## 7. Uji

```bash
npm test      # uji logika (node --test)
npm run build # validasi + salin ke dist/
```

Uji mencakup pembaca PDF kalender/jadwal, struktur unggah satu tombol, mode
"Semua Kelas", dan label cadangan Drive.
