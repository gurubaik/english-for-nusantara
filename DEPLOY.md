# Panduan Terbit - English For Nusantara

Perbaikan sinkronisasi (hasil tugas siswa telat/tidak masuk ke portal guru) terdiri atas
dua bagian yang **wajib diterbitkan keduanya**. Situs statis saja tidak cukup.

## 1. Backend: Google Apps Script (Code.gs) - WAJIB

Perubahan server ada di `Code.gs`. Tanpa langkah ini klien versi baru tetap berjalan,
tetapi memakai jalur lama (tanpa indeks revisi dan tanpa pemangkas cap waktu).

1. Buka spreadsheet > Extensions > Apps Script.
2. Hapus seluruh isi editor, tempel seluruh isi `Code.gs` dari folder ini, lalu Simpan.
3. Deploy > Manage deployments > (ikon pensil) > Version: **New version** > Deploy.
4. Pastikan URL `/exec` yang dipakai aplikasi tetap sama (deployment lama diperbarui,
   bukan dibuat baru), agar `DEFAULT_GAS_URL` di `index.html` tidak perlu diubah.

Fungsi baru yang harus ada setelah deploy (bisa diuji dari editor):

- `getSpaceStamp` - mengembalikan `rev`, `updatedAt`, `writerRole`, `student`.
- `clampFutureTs_` + `FUTURE_TS_TOLERANCE_MS_` (2 menit).
- `readSyncIndex_`, `bumpSyncRevision_`, `spaceStamp_` dengan berkas `sync_index.json`.

Uji cepat tanpa aplikasi: kirim POST `{"action":"getSpaceStamp","email":"<email guru>"}`.
Jawaban `{"status":"ok", ..., "rev":N, "indexed":true|false}` berarti server sudah baru.
`indexed:false` pada guru yang belum pernah sinkron adalah normal.

## 2. Frontend: situs statis

- `npm run build` menghasilkan `dist/` (index.html, belajar.html, banner.png,
  og-image.jpg) lalu terbit otomatis oleh hosting Cloud.
- `Code.gs` tidak pernah disalin ke `dist/` (kode server tidak boleh tersaji publik);
  sudah diverifikasi: `https://<situs>/Code.gs` mengembalikan 404.
- Berkas `.nojekyll` sengaja tidak disertakan karena hosting Cloud menolak path tanpa
  ekstensi (`invalid_site_path`).

## 3. Supabase - WAJIB bila situs memakai Supabase

Realtime antar perangkat memakai Supabase. Ada dua langkah wajib.

### 3a. Jalankan ulang skema SQL

`supabase/01_skema.sql` berubah: ada tabel `kelas_revisi`, trigger revisi, dan
pemangkas cap waktu di `merge_siswa`. Buka Supabase > SQL Editor > New query,
tempel **seluruh** isi berkas itu, lalu Run. Skrip aman dijalankan berulang
(semua perintah memakai `if not exists` / `drop ... if exists` / blok exception).

Tanpa langkah ini: realtime siswa tidak jalan (tabel `kelas_revisi` belum ada),
dan cap waktu dari perangkat berjam maju masih bisa mengunci data.

### 3b. Isi supabase-config.js

Berkas ini sengaja dikirim kosong supaya tidak ada kredensial di repo publik.
Isi dua nilai dari Supabase > Project Settings > API:

```js
window.EFN_SB = {
  url: 'https://xxxxx.supabase.co',
  anonKey: 'kunci anon public'
};
```

Kunci `anon` memang dirancang untuk publik; keamanan datanya dijaga oleh RLS dan
fungsi SQL. Jangan pernah menaruh kunci `service_role` di berkas ini.

## 4. Uji

```
npm test          # 12 uji logika penggabungan, pemangkas cap waktu, indeks revisi, paritas klien-server
npm run build     # validasi struktur HTML + salin ke dist/
```

## Perilaku sinkronisasi setelah perbaikan

| Aspek | Sebelum | Sesudah |
| --- | --- | --- |
| Cap waktu perubahan | `Date.now()` perangkat | jam server (`noteServerTime`) + naik monoton |
| Jam perangkat maju (mis. +3 jam) | data terkunci, koreksi guru selalu kalah | dipangkas ke waktu server + 2 menit |
| Polling guru | tarik data penuh tiap 15 detik | cek `rev` dulu, data penuh hanya bila berubah; interval 8 detik |
| Polling siswa | tarik data penuh tiap 30 detik | cek `rev` dulu; interval 12 detik |
| Tanda tangan data guru | tanpa `interaktif` | `interaktif` ikut dihitung, hasil belajar siswa memicu render ulang |
| Jeda kirim hasil belajar interaktif | 5000 ms | 1200 ms |
| `res.json()` tanpa waktu server | ya | `jsonResponse` menyertakan `serverTime` |
| Realtime guru (Supabase) | hanya tabel `siswa` | `siswa` + `kelas` (perubahan ujian/materi/Premium dari perangkat lain ikut masuk) |
| Realtime siswa (Supabase) | tidak ada | tabel `kelas_revisi` (nomor revisi saja, tanpa data) memicu tarik data |
| Sambung ulang realtime | tidak ada | otomatis saat tab aktif kembali / jaringan pulih |
| Cap waktu masa depan di PostgreSQL | tidak dipangkas | dipangkas di `merge_siswa` (server + 2 menit) |
| PIN siswa pada balasan kelas | semua PIN tersebar | hanya PIN milik penanya (setelah nama + PIN cocok) |
| Kiriman siswa tanpa nama | dianggap milik semua murid | ditolak server |
| PIN siswa saat guru menyimpan | bisa terhapus jadi kosong | nilai PIN lama dipertahankan |
