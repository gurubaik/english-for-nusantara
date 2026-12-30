# Catatan Deploy & Perubahan

Aplikasi: English For Nusantara (`index.html`, `belajar.html`) + backend Google Apps Script
(`Code.gs`) + Supabase (opsional, jalur data utama bila dikonfigurasi).

## 1. Terbitkan situs

- Hosting Cloud: `npm run build` lalu publikasikan. `dist/` hanya berisi berkas situs
  (`index.html`, `belajar.html`, aset, `supabase-adapter.js`, `supabase-config.js`, templat xlsx,
  dan arsip unduhan). `Code.gs` dan `supabase/01_skema.sql` tidak pernah disalin ke `dist/`.
- GitHub Pages: pakai arsip siap-unggah di folder `downloads/`.

## 2. Deploy ulang server

Deploy > Manage deployments > Edit > Version: New version > Deploy. Jangan buat deployment baru
agar URL `/exec` tetap sama.

## 3. Supabase (opsional)

1. SQL Editor > tempel `supabase/01_skema.sql` > Run.
2. Database > Publications > `supabase_realtime` harus memuat `kelas` dan `kelas_revisi`.
3. Isi `supabase-config.js` dengan `url` dan `anonKey` (kunci publik).
4. Periksa: lencana login menjadi `Supabase Terhubung`, atau `await efnCekSupabase()` di konsol.

## 4. Perilaku sinkronisasi

| Keadaan | Sebelum | Sesudah |
|---|---|---|
| Jam perangkat siswa tertinggal | cap waktu `_ts` lebih kecil -> hasil tugas kalah saat digabung, tidak muncul di portal guru | cap waktu mengikuti jam server (`noteServerTime`), naik monoton |
| Jam perangkat maju (+3 jam) | cap waktu masa depan mengunci data; suntingan guru selalu kalah | dipangkas ke waktu server (`clampFutureTs_`, toleransi 2 menit) |
| Perubahan hasil belajar mandiri siswa | tidak memicu render ulang di perangkat guru | `interaktif` masuk tanda tangan data |
| Polling | tarik seluruh kelas tiap 15/30 detik | cek revisi murah (`getSpaceStamp`) tiap 8/12 detik, tarik penuh hanya bila rev berubah |
| Kirim hasil interaktif | jeda 5000 ms | jeda 1200 ms |
| Realtime guru | tidak ada | Supabase Realtime (`siswa`, `kelas_revisi`) + penyegaran saat tab aktif kembali |

## 5. Alokasi Waktu (kalender & jadwal)

Sumber data hanya dua dokumen: Kalender Pendidikan dan Jadwal Pelajaran. Keduanya digabung ke
satu paket konfirmasi, tidak saling menghapus, lalu membentuk keterangan yang dipakai Prota dan
Promes. Pembaca PDF menormalkan token pdf.js lebih dulu (`pdfTokenKata`, `pdfTeksRapat`) karena
pdf.js kerap memberi token multi-kata (`"2-3 Juli"`) dan teks kembar; tanpa itu PDF Excel
ditolak dengan pesan "teks tidak dikenali". Uji: `tests/alokasi-pdf.test.mjs` (13 uji, memakai
token pdf.js asli di `tests/fixtures/`).

## 6. Uji

```bash
npm test    # 13 uji pembaca PDF alokasi waktu
npm run build
```
