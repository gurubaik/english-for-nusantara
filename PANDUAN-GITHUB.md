# Panduan Deploy English For Nusantara ke GitHub Pages

## 1. Isi arsip siap-unggah

Semua berkas berada di **akar zip**, jadi setelah diekstrak isinya langsung menjadi akar repo.

| Berkas | Keterangan |
|---|---|
| `index.html` | Portal guru, siswa, admin (aplikasi utama) |
| `belajar.html` | Materi belajar interaktif (dibuka dalam iframe oleh `index.html`) |
| `banner.png`, `og-image.jpg` | Aset gambar |
| `supabase-adapter.js`, `supabase-config.js` | Jalur data Supabase (opsional) |
| `Template_Perhitungan_Nilai.xlsx` | Templat unduhan |
| `PANDUAN-GITHUB.md`, `PANDUAN-SUPABASE.txt`, `DEPLOY.md` | Panduan |

## 2. Langkah unggah

1. Buat repo publik baru, misalnya `english-for-nusantara`.
2. Ekstrak zip, lalu unggah **semua berkasnya** ke **Add file > Upload files**.
3. `Settings > Pages`: Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, **Save**.
4. Tunggu 1-3 menit, lalu buka `https://<nama-user>.github.io/<nama-repo>/`.

Semua `src`/`href` di kedua HTML bersifat relatif, jadi aman di subpath `/<nama-repo>/`.

## 3. Arsip yang berisi `Code.gs`

`Code.gs` adalah kode server Apps Script dan **tidak boleh** tersaji publik: GitHub Pages
menyajikan setiap berkas di akar repo, sehingga `https://<user>.github.io/<repo>/Code.gs`
bisa diunduh siapa pun. Kalau Anda memakai varian arsip yang memuat `Code.gs` dan
`supabase/01_skema.sql`:

- pakai varian **jekyll** (tanpa `.nojekyll`, ada `_config.yml` berisi daftar `exclude`),
  sehingga kedua berkas tetap ada di repo tetapi tidak terbit di situs;
- atau jangan unggah kedua berkas itu sama sekali.

## 4. Alokasi Waktu: hanya dua dokumen sumber

Menu **Alokasi Waktu (Kalender & Jadwal)** punya **satu tombol unggah** saja:

- unggah **Kalender Pendidikan** dan/atau **Jadwal Pelajaran** (PDF; JPG/PNG hanya diarsipkan);
- jenis dokumen **dikenali otomatis** dari hasil baca, jadi tidak ada pilihan jenis;
- satu PDF boleh memuat keduanya, dan berkas kedua bisa ditambahkan kemudian tanpa menghapus
  hasil yang pertama;
- hari libur **terbaca otomatis** dari agenda kalender - tidak ada lagi isian libur manual;
  tombol Hapus per baris tetap ada untuk membuang tanggal yang tidak dipakai;
- hasil baca keduanya menjadi **keterangan** (tanggal semester, libur, agenda, asesmen, hari
  dan JP tiap kelas) yang dipakai **Prota** dan **Promes**. Panel "Siap dipakai" menyebut apa
  yang masih kurang dan memberi pintasan ke kedua menu itu.

## 5. Sinkronisasi antar perangkat

- Jam klien diselaraskan ke jam server (`serverTime` dari Apps Script, `waktu` dari Supabase),
  sehingga cap waktu perubahan (`_ts`) sebanding antar perangkat.
- Portal guru memeriksa penanda revisi lebih dulu (`getSpaceStamp`) sebelum menarik data
  penuh; interval 8 detik. Siswa 12 detik.
- Bila Supabase aktif (`supabase-config.js` terisi), realtime memakai websocket Supabase;
  bila tidak, aplikasi memakai penarikan berkala Apps Script.

## 6. Uji

```
npm test        # 20 uji: pembaca PDF alokasi waktu + struktur unggah + libur otomatis
npm run build   # menyalin sumber ke dist/ (hosting Cloud hanya menyajikan dist/)
```

Uji memuat fungsi langsung dari `index.html`, jadi yang diuji adalah kode yang benar-benar
terbit. Fixture berisi token teks hasil pdf.js, sehingga uji tidak memerlukan berkas PDF.
