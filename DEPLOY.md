# Catatan Rilis — English For Nusantara

## v2.7.0 — Warna kalender

Perubahan pada modul Alokasi Waktu (`index.html`):

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Pertemuan Bahasa Inggris | `bg-indigo-500` (indigo pekat, teks putih) | `bg-indigo-200` (indigo lembut, teks indigo tua) |
| Kelas lain yang diajar | `bg-indigo-200` | `bg-indigo-100` (lebih lembut dari kelas aktif) |
| Hari Minggu | abu-abu `bg-slate-200` | merah tebal `bg-red-500`, teks putih |
| Libur kalender pendidikan | `bg-rose-300` (pink muda) | merah tua `bg-red-700`, teks putih |
| Tanggal merah nasional | tidak dibedakan (bisa jadi indigo/amber) | merah `bg-red-600`, teks putih |
| Legenda | 6 entri | 8 entri, urut dari merah ke putih |

Tanggal merah nasional dibaca dari daftar `KAL_LIBUR_2627` lewat fungsi baru `kalLiburNasional()`
(23 tanggal untuk TP 2026/2027, dihitung sekali lalu di-cache). Prioritas warna:
Minggu → libur kalender → tanggal merah nasional → pertemuan Bahasa Inggris → kelas lain →
tanpa KBM → Sabtu tanpa jadwal → hari efektif.

## Deploy server

`Code.gs` di Apps Script: tempel seluruh isi, Simpan, lalu
Deploy > Manage deployments > Edit > Version: **New version** > Deploy (jangan buat deployment baru
agar URL `/exec` tidak berubah).

`supabase/01_skema.sql`: SQL Editor > New query > Run (aman diulang).
