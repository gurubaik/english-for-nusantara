// ===== KONFIGURASI SUPABASE =====
// Diambil dari Supabase: Project Settings > Data API (Project URL) dan API Keys (publishable key).
//
// PENTING: "url" adalah ALAMAT PROYEK, bukan kunci. Bentuknya:
//     https://<project-ref>.supabase.co
// Boleh ditulis ringkas: cukup <project-ref> (mis. abcdefghijklmnop) - aplikasi melengkapinya.
// Kunci gaya baru (sb_publishable_...) tidak memuat nama proyek, jadi URL tidak bisa diturunkan
// dari kunci; nilainya harus diambil dari dasbor Supabase.
//
// url kosong = aplikasi berjalan lewat Apps Script saja (bukan galat).
// Urutan akses data saat url terisi: Supabase lebih dulu, lalu Apps Script sebagai cadangan.
//
// CATATAN KEAMANAN: kunci di bawah adalah kunci PUBLIK (pengganti "anon key") yang memang
// dirancang untuk disebar ke peramban. Isinya hanya boleh sebatas hak akses yang diatur
// aturan RLS di database. JANGAN pernah menaruh kunci rahasia (sb_secret_..., service_role)
// di berkas ini karena berkas ini tersaji publik.
window.EFN_SB = {
  url: 'https://okqdxmbwtuvbqepocowf.supabase.co',
  anonKey: 'sb_publishable_CrOd2Q6uLy03dIcAScDvoQ_yuLC9eLP'
};
