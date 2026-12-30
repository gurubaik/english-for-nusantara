# DEPLOY - English For Nusantara

## A. Situs statis (GitHub Pages / hosting Cloud)

1. `npm test` - 20 uji harus lulus.
2. `npm run build` - menyalin `index.html`, `belajar.html`, aset, adapter Supabase, dan arsip
   unduhan yang diizinkan ke `dist/`.
3. Terbitkan isi `dist/`. Untuk GitHub Pages, ekstrak arsip siap-unggah lalu unggah seluruh
   isinya ke akar repo (`PANDUAN-GITHUB.md`).

`dist/` selalu dibersihkan lebih dulu, jadi berkas lama tidak ikut terbit. `Code.gs` dan
`supabase/01_skema.sql` tidak pernah disalin ke `dist/`; build menolak arsip unduhan yang
memuat keduanya.

## B. Server Apps Script (`Code.gs`)

1. Buka editor Apps Script, ganti seluruh isi `Code.gs`, **Simpan**.
2. **Deploy > Manage deployments > Edit > Version: New version > Deploy** (jangan membuat
   deployment baru, agar URL `/exec` tetap sama dan tidak perlu mengubah `DEFAULT_GAS_URL`).
3. Token (`WA_TOKEN`, `WA_API_KEY`, `ADMIN_KEY`) disimpan di **Script Properties**, bukan di
   kode.

## C. Supabase (opsional)

1. Jalankan `supabase/01_skema.sql` di **SQL Editor** (aman diulang).
2. Isi `supabase-config.js` dengan Project URL dan publishable key.
3. Periksa status koneksi di halaman login (lencana **Supabase**) atau di konsol:
   `await efnCekSupabase()`. Rincian ada di `PANDUAN-SUPABASE.txt`.
4. Jangan pernah menaruh kunci `sb_secret_...` / `service_role` di `supabase-config.js`.

## D. Perilaku sebelum dan sesudah

| Keadaan | Sebelum | Sesudah |
|---|---|---|
| Jam perangkat siswa tertinggal | cap waktu `_ts` lebih kecil, hasil tugas kalah saat digabung sehingga tidak muncul di portal guru | jam diselaraskan ke server, `touchField` naik monoton |
| Jam perangkat maju berjam-jam | data terkunci, suntingan guru selalu kalah | cap waktu dipangkas, suntingan guru menang |
| Perubahan dari perangkat lain | tidak ada penanda revisi, polling selalu menarik data penuh | `getSpaceStamp` (revisi) lebih dulu, tarik penuh hanya bila berubah |
| Hasil belajar interaktif siswa | tidak masuk tanda tangan data guru | `interaktif` ikut dalam tanda tangan |
| Alokasi Waktu | dua tombol unggah, libur diisi manual, menerapkan satu dokumen menghapus yang lain | satu tombol unggah, jenis dikenali otomatis, libur terbaca otomatis, dokumen tidak saling menghapus |
| PDF Alokasi Waktu | token multi-kata pdf.js dan teks kembar membuat hasil baca 0 agenda | token dipecah per kata dan kata kembar dibuang; kalender 73 agenda, jadwal 21 kelas / 34 kode guru |
