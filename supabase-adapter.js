/* EFN x Supabase (tahap 1) — mempercepat data kelas, hasil ujian, nilai, dan Premium.
   Tidak aktif bila supabase-config.js kosong. Bila Supabase gagal, semua otomatis kembali ke Apps Script. */
(function () {
    // ===== DIAGNOSTIK KONEKSI SUPABASE =====
    // Aplikasi selalu kembali ke Apps Script bila Supabase mati, sehingga kegagalan
    // Supabase tidak pernah muncul sebagai galat. Karena itu status koneksi dicatat dan
    // ditampilkan di tiga tempat: lencana "Supabase" di halaman login, baris pada
    // "Cek Status Sistem" (panel admin), dan fungsi konsol: await efnCekSupabase()
    const C = window.EFN_SB || {};
    const SB_URL_MENTAH = String(C.url || '').trim();
    const SB_KEY = String(C.anonKey || '').trim();
    // Kunci gaya baru Supabase (sb_publishable_... / sb_secret_...) BUKAN JWT dan tidak
    // memuat nama proyek, jadi alamat proyek tidak bisa ditebak dari kunci.
    const KUNCI_BARU = /^sb_[a-z]+_/i.test(SB_KEY);

    // `url` wajib berupa ALAMAT proyek: https://<project-ref>.supabase.co
    // Boleh ditulis ringkas: cukup <project-ref> (mis. abcdefghijklmnop).
    function normalisasiUrl(mentah) {
        let u = String(mentah || '').trim().replace(/\/+$/, '');
        if (!u) return '';
        if (/^sb_[a-z]+_/i.test(u)) return '';   // yang diisi kunci, bukan alamat proyek
        if (/^https?:\/\//i.test(u)) return u.replace(/\/+$/, '');
        u = u.replace(/^\/+/, '');
        if (/\.supabase\.(co|in|net)$/i.test(u)) return 'https://' + u;
        return 'https://' + u + '.supabase.co';
    }
    const SB_URL = normalisasiUrl(SB_URL_MENTAH);
    const urlBerisiKunci = !!SB_URL_MENTAH && !SB_URL;

    const status = {
        dikonfigurasi: !!(SB_URL && SB_KEY),
        url: SB_URL,
        urlMentah: SB_URL_MENTAH,
        kunci: SB_KEY ? (KUNCI_BARU ? 'publishable' : (/^eyJ/.test(SB_KEY) ? 'jwt' : 'lain')) : 'kosong',
        sdk: false,
        kanal: 'belum',
        rpcOk: 0,
        rpcGagal: 0,
        viaSupabase: 0,
        viaAppsScript: 0,
        // Urutan akses data: Supabase lebih dulu, Apps Script menyusul sebagai cadangan.
        jalur: 'Apps Script',
        terakhirGalat: '',
        terakhirOk: null,
        terhubung: false,
        // null = belum diketahui, true = tabel/fungsi ada, false = supabase/01_skema.sql belum dijalankan
        skemaSiap: null
    };
    window.EFN_SB_STATUS = status;

    // Proyek Supabase bisa terjangkau dan kunci diterima, tetapi tabel/fungsinya belum ada
    // (supabase/01_skema.sql belum dijalankan). Keadaan itu bukan 'gagal koneksi', jadi
    // dibedakan agar pesan yang muncul benar.
    function catatSkema(httpStatus, teks) {
        if (httpStatus === 200) { status.skemaSiap = true; return true; }
        const t = String(teks || '');
        if (httpStatus === 404 && /PGRST20[25]|Could not find the (table|function)/i.test(t)) status.skemaSiap = false;
        return false;
    }

    function lencanaStatus() {
        try {
            let el = document.getElementById('supabase-status-badge');
            if (!el) {
                const anchor = document.getElementById('cloud-status-badge');
                if (!anchor || !anchor.parentNode) return;
                el = document.createElement('span');
                el.id = 'supabase-status-badge';
                anchor.parentNode.insertBefore(el, anchor.nextSibling);
            }
            let teks = 'Supabase: Tidak Aktif';
            let kelas = 'text-[11px] font-bold text-slate-400';
            let judul = 'supabase-config.js kosong: aplikasi berjalan lewat Apps Script saja. Ini normal bila belum memakai Supabase.';
            if (status.dikonfigurasi) {
                if (status.terhubung) {
                    teks = 'Supabase Terhubung ✓';
                    kelas = 'text-[11px] font-extrabold text-mint';
                    judul = 'Jalur data terakhir: ' + status.jalur + ' (urutan: Supabase lebih dulu, Apps Script cadangan). RPC berhasil: ' + status.rpcOk
                        + ', lewat Supabase: ' + status.viaSupabase + ', cadangan Apps Script: ' + status.viaAppsScript
                        + ', kanal realtime: ' + status.kanal + ', terakhir: ' + (status.terakhirOk || '-');
                } else if (status.skemaSiap === false) {
                    teks = 'Supabase: Skema belum dijalankan';
                    kelas = 'text-[11px] font-extrabold text-amber-600';
                    judul = 'Proyek Supabase terjangkau dan kunci diterima, tetapi tabel/fungsi belum ada. Jalankan isi supabase/01_skema.sql di Supabase > SQL Editor. Sementara ini data tetap lewat Apps Script (jalur cadangan).';
                } else if (status.rpcGagal > 0 || status.kanal === 'CHANNEL_ERROR' || status.kanal === 'TIMED_OUT') {
                    teks = 'Supabase Gagal';
                    kelas = 'text-[11px] font-extrabold text-red-600';
                    judul = 'Gagal: ' + (status.terakhirGalat || status.kanal) + '. Data tetap jalan lewat Apps Script (jalur cadangan).';
                } else {
                    teks = 'Supabase: Menghubungkan...';
                    judul = 'Terkonfigurasi, belum ada balasan dari Supabase. Jalankan efnCekSupabase() di konsol peramban.';
                }
            } else if (urlBerisiKunci) {
                teks = 'Supabase: URL belum diisi';
                kelas = 'text-[11px] font-extrabold text-amber-600';
                judul = 'Kolom url berisi kunci (sb_publishable_...), bukan alamat proyek. Isi url dengan Project URL dari Supabase > Project Settings > Data API, contoh https://abcdefghijkl.supabase.co . Sementara ini data lewat Apps Script.';
            } else if (SB_KEY && !SB_URL) {
                teks = 'Supabase: URL belum diisi';
                kelas = 'text-[11px] font-extrabold text-amber-600';
                judul = 'Kunci sudah diisi, tetapi url masih kosong. Isi url di supabase-config.js dengan Project URL (https://<project-ref>.supabase.co). Sementara ini data lewat Apps Script.';
            }
            el.textContent = teks;
            el.className = kelas;
            el.title = judul;
        } catch (e) { /* abaikan: lencana hanya penanda, tidak boleh mengganggu aplikasi */ }
    }
    try { document.addEventListener('DOMContentLoaded', lencanaStatus); } catch (e) { /* abaikan */ }
    setInterval(lencanaStatus, 10000);
    lencanaStatus();

    if (!status.dikonfigurasi) {
        status.kanal = 'tidak aktif';
        window.efnCekSupabase = function () {
            const rep = {
                dikonfigurasi: false,
                url: SB_URL,
                urlMentah: SB_URL_MENTAH,
                kunci: status.kunci,
                terhubung: false,
                kanal: 'tidak aktif',
                jalur: 'Apps Script',
                waktu: new Date().toISOString(),
                pesan: urlBerisiKunci
                    ? 'Kolom url berisi kunci (sb_publishable_...), bukan alamat proyek. Isi url dengan Project URL: https://<project-ref>.supabase.co'
                    : (SB_KEY ? 'Kunci sudah diisi tetapi url kosong. Isi url dengan Project URL: https://<project-ref>.supabase.co'
                              : 'supabase-config.js kosong: aplikasi berjalan lewat Apps Script saja (bukan galat).')
            };
            try { console.warn('[Supabase] BELUM DIATUR.', rep); } catch (e) { /* abaikan */ }
            lencanaStatus();
            return Promise.resolve(rep);
        };
        return;
    }

    let sb = null;
    const ready = new Promise(res => {
        if (window.supabase) return res();
        const s = document.createElement('script');
        // 2.121.0 (bukan 2.45.4): kunci gaya baru Supabase (sb_publishable_...) butuh SDK terbaru.
        s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';
        s.onload = res; s.onerror = res; document.head.appendChild(s);
        // Jaring pengaman: bila CDN tidak menjawab sama sekali (diblokir jaringan sekolah /
        // ekstensi peramban), janji ini tidak boleh menggantung. Dengan ini status SDK
        // dilaporkan "tidak termuat" dan aplikasi tetap jalan lewat Apps Script.
        setTimeout(res, 8000);
    }).then(() => {
        if (window.supabase) sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
        status.sdk = !!sb;
        lencanaStatus();
    });
    const rpc = async (nama, args) => {
        try {
            await ready; if (!sb) throw new Error('SDK Supabase belum termuat');
            const r = await sb.rpc(nama, args); if (r.error) throw r.error;
            status.rpcOk++; status.terhubung = true; status.viaSupabase++;
            status.jalur = 'Supabase'; status.terakhirOk = new Date().toISOString(); lencanaStatus();
            return r.data;
        } catch (e) {
            const msg = String((e && e.message) || e);
            status.rpcGagal++; status.terakhirGalat = msg;
            if (/PGRST20[25]/.test(msg)) status.skemaSiap = false;
            lencanaStatus();
            throw e;
        }
    };

    // Pemeriksaan koneksi menyeluruh tanpa mengubah data. Panggil di konsol: await efnCekSupabase()
    window.efnCekSupabase = async function () {
        const rep = {
            dikonfigurasi: true,
            url: SB_URL,
            sdk: false,
            rest: null,
            kanal: status.kanal,
            sesiGuru: null,
            kunci: status.kunci,
            jalur: status.jalur,
            viaSupabase: status.viaSupabase,
            viaAppsScript: status.viaAppsScript,
            rpcOk: status.rpcOk,
            rpcGagal: status.rpcGagal,
            galatTerakhir: status.terakhirGalat,
            skemaSiap: status.skemaSiap,
            terhubung: false,
            waktu: new Date().toISOString()
        };
        try { await ready; rep.sdk = !!sb; } catch (e) { rep.galatSdk = String((e && e.message) || e); }
        // Membaca 1 baris kelas_revisi: anon diizinkan, tanpa data pribadi, tanpa mengubah data.
        try {
            const urlRevisi = SB_URL + '/rest/v1/kelas_revisi?select=class_code&limit=1';
            rep.header = KUNCI_BARU ? 'apikey' : 'apikey+authorization';
            let r = await fetch(urlRevisi, { headers: headerKunci(), cache: 'no-store' });
            // Kunci gaya baru bukan JWT. Bila server menolak bentuk pertama, coba bentuk kedua
            // (apikey + Authorization) sebelum menyimpulkan koneksi gagal.
            if (KUNCI_BARU && (r.status === 401 || r.status === 403)) {
                r = await fetch(urlRevisi, { headers: headerKunci(true), cache: 'no-store' });
                rep.header = 'apikey+authorization';
            }
            rep.rest = r.status;
            if (r.status === 200) { rep.terhubung = true; catatSkema(200, ''); }
            else {
                rep.pesanRest = String(await r.text()).slice(0, 300);
                catatSkema(r.status, rep.pesanRest);
            }
            rep.skemaSiap = status.skemaSiap;
            if (status.skemaSiap === false && !rep.pesan) rep.pesan = 'Proyek terjangkau dan kunci diterima, tetapi tabel/fungsi belum ada: jalankan supabase/01_skema.sql di Supabase > SQL Editor.';
        } catch (e) { rep.galatRest = String((e && e.message) || e); }
        try { if (sb) { const s = await sb.auth.getSession(); rep.sesiGuru = !!(s && s.data && s.data.session); } } catch (e) { /* abaikan */ }
        if (rep.terhubung) { status.terhubung = true; status.terakhirOk = rep.waktu; }
        lencanaStatus();
        try { console.log('[Supabase] ' + (rep.terhubung ? 'TERHUBUNG' : 'TIDAK TERHUBUNG'), rep); } catch (e) { /* abaikan */ }
        return rep;
    };
    // Kunci gaya lama (JWT anon) dikirim di apikey + Authorization; kunci gaya baru
    // (sb_publishable_...) bukan JWT sehingga cukup di apikey.
    // ===== DAFTAR OBJEK SKEMA =====
    // Pesan "skema belum dijalankan" baru berguna bila jelas objek mana yang belum ada.
    // Semua pemeriksaan di bawah tidak mengubah data: kode kelas uji dipilih agar tidak
    // pernah cocok dengan kelas sungguhan, sehingga fungsi siswa_* langsung menolak.
    const OBJEK_SKEMA = [
        { nama: 'tabel kelas', jenis: 'tabel', path: '/rest/v1/kelas?select=class_code&limit=1' },
        { nama: 'tabel siswa', jenis: 'tabel', path: '/rest/v1/siswa?select=sid&limit=1' },
        { nama: 'tabel kelas_revisi', jenis: 'tabel', path: '/rest/v1/kelas_revisi?select=class_code&limit=1' },
        { nama: 'fungsi siswa_masuk', jenis: 'rpc', rpc: 'siswa_masuk', args: { p_code: 'EFNCEK-0', p_nama: 'cek', p_pin: '0' } },
        { nama: 'fungsi siswa_tarik', jenis: 'rpc', rpc: 'siswa_tarik', args: { p_code: 'EFNCEK-0', p_sid: '0', p_pin: '0' } },
        { nama: 'fungsi siswa_kirim', jenis: 'rpc', rpc: 'siswa_kirim', args: { p_code: 'EFNCEK-0', p_sid: '0', p_pin: '0', p_data: {} } },
        { nama: 'fungsi siswa_pesan_premium', jenis: 'rpc', rpc: 'siswa_pesan_premium', args: { p_code: 'EFNCEK-0', p_sid: '0', p_pin: '0', p_sem: '1' } }
    ];

    function objekAda(status, teks) {
        const t = String(teks || '');
        // 404 PGRST205 (tabel) / PGRST202 (fungsi) = objek belum dibuat.
        if (status === 404 && /PGRST20[25]|Could not find the (table|function)/i.test(t)) return false;
        // 401/403 = objek ada tetapi menolak peran ini (mis. fungsi khusus guru).
        if (status === 401 || status === 403) return true;
        return status >= 200 && status < 300;
    }

    // Periksa objek skema satu per satu. Dipanggil manual (Cek Status Sistem).
    window.efnCekSkema = async function () {
        const rep = { objek: {}, kurang: [], lengkap: false, waktu: new Date().toISOString() };
        if (!status.dikonfigurasi) { rep.pesan = 'Supabase belum diatur (supabase-config.js kosong).'; return rep; }
        for (const o of OBJEK_SKEMA) {
            let ada = false;
            try {
                let r;
                if (o.jenis === 'tabel') {
                    r = await fetch(SB_URL + o.path, { headers: headerKunci(), cache: 'no-store' });
                } else {
                    r = await fetch(SB_URL + '/rest/v1/rpc/' + o.rpc, {
                        method: 'POST',
                        headers: Object.assign({ 'Content-Type': 'application/json' }, headerKunci()),
                        body: JSON.stringify(o.args || {}),
                        cache: 'no-store'
                    });
                }
                let teks = '';
                try { teks = await r.text(); } catch (e) { /* abaikan */ }
                ada = objekAda(r.status, teks);
                if (o.jenis === 'tabel' && r.status === 200) catatSkema(200, '');
                if (o.jenis === 'tabel' && r.status === 404) catatSkema(404, teks);
            } catch (e) { ada = false; }
            rep.objek[o.nama] = ada;
            if (!ada) rep.kurang.push(o.nama);
        }
        rep.lengkap = rep.kurang.length === 0;
        lencanaStatus();
        return rep;
    };

    function headerKunci(pakaiAuth) {
        const h = { apikey: SB_KEY };
        if (pakaiAuth || !KUNCI_BARU) h.Authorization = 'Bearer ' + SB_KEY;
        return h;
    }
    const palsu = j => ({ ok: true, json: async () => j, text: async () => JSON.stringify(j) });

    // ===== DETAK KONEKSI =====
    // Sinyal "terkoneksi" tidak boleh menunggu ada aksi pengguna. Detak membaca 1 baris
    // kelas_revisi (tanpa data pribadi, tanpa mengubah data) agar lencana berubah sendiri
    // menjadi "Supabase Terhubung" begitu jaringan siap.
    async function detak() {
        if (!status.dikonfigurasi || status.terhubung) return;
        try {
            const r = await fetch(SB_URL + '/rest/v1/kelas_revisi?select=class_code&limit=1', { headers: headerKunci(), cache: 'no-store' });
            if (r && r.status === 200) { status.skemaSiap = true; status.terhubung = true; status.terakhirOk = new Date().toISOString(); lencanaStatus(); }
            else if (r && r.status === 404) {
                let t = ''; try { t = await r.text(); } catch (e) { /* abaikan */ }
                if (catatSkema(r.status, t) === false) { status.terakhirGalat = 'Tabel kelas_revisi belum ada: supabase/01_skema.sql belum dijalankan'; lencanaStatus(); }
            }
        } catch (e) { /* diam: penarikan berkala tetap jalan lewat Apps Script */ }
    }
    setTimeout(detak, 1500);
    setInterval(() => { try { if (!document.hidden) detak(); } catch (e) { /* abaikan */ } }, 30000);
    // Waktu server Supabase (kolom "waktu") dipakai menyelaraskan jam perangkat, sama
    // seperti serverTime dari Apps Script: cap waktu (_ts) harus sebanding antar perangkat.
    const catatJam = w => { try { const t = Date.parse(w); if (isFinite(t) && typeof noteServerTime === 'function') noteServerTime({ serverTime: t }); } catch (e) { /* abaikan */ } };
    const fetchAsli = window.fetchGas;
    const snapCache = {}, hashSiswa = {}; let hashSnap = {}, kredLogin = null, sejak = 'epoch', materiOk = {}, sesiGuru = false;

    // ===== SISWA =====
    function kred() { try { if (state.auth.role !== 'student') return null; const { r, st } = getLoggedStudent(); return { code: r.classCode, sid: String(st.id), pin: String(st.pin) }; } catch (e) { return null; } }
    function bangunSpace(kelas, siswa, teman) {
        const sn = kelas.snapshot || snapCache[kelas.class_code] || {};
        return Object.assign({}, sn, { rombels: { [kelas.rombel_id]: { id: kelas.rombel_id, grade: kelas.grade, label: kelas.label, classCode: kelas.class_code, students: [siswa].concat((teman || []).filter(t => String(t.id) !== String(siswa.id)).map(t => ({ id: t.id, name: t.name, pin: '', scores: {}, att: [] }))) } } });
    }
    function mutiaraMateri(b, url) {   // materi unggahan (besar) diambil sekali lewat Apps Script
        if (materiOk[b.classCode]) return; materiOk[b.classCode] = true;
        fetchAsli(url, { method: 'POST', body: JSON.stringify({ action: 'loadClassByCode', classCode: b.classCode }) }, 120000).then(r => r.json()).then(j => {
            const sp = j && j.teacherSpace && state.teacherSpaces[j.teacherKey]; if (sp && j.teacherSpace.uploadedResources) { sp.uploadedResources = j.teacherSpace.uploadedResources; persist(); }
        }).catch(() => { materiOk[b.classCode] = false; });
    }
    window.fetchGas = async function (url, opts, ms) {
        let b = null; try { b = opts && opts.body ? JSON.parse(opts.body) : null; } catch (e) { /* bukan JSON */ }
        if (b) {
            try {
                if (b.action === 'loadClassByCode' && state.auth.role !== 'teacher') {
                    const k = kredLogin || kred();
                    if (k && (k.name || k.sid)) {
                        let d;
                        if (k.name) d = await rpc('siswa_masuk', { p_code: b.classCode, p_nama: k.name, p_pin: k.pin });
                        else d = await rpc('siswa_tarik', { p_code: k.code, p_sid: k.sid, p_pin: k.pin, p_sejak: snapCache[k.code] ? (sejak === 'epoch' ? 'epoch' : sejak) : 'epoch' });
                        // TERKUNCI = pembatasan percobaan dari Supabase; jangan dilewati lewat
                        // Apps Script karena di sana tidak ada penghitung percobaan.
                        if (d && d.error === 'TERKUNCI') return palsu({ status: 'error', message: 'Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi.' });
                        // Galat lain (mis. skema belum dijalankan, kunci salah, proyek dijeda)
                        // -> lanjut ke Apps Script sebagai jalur cadangan.
                        if (d && d.error) { status.viaAppsScript++; status.jalur = 'Apps Script'; status.terakhirGalat = String(d.error); lencanaStatus(); }
                        if (d && d.ok) {
                            status.jalur = 'Supabase';
                            catatJam(d.waktu);
                            const kelas = d.kelas || { class_code: k.code, rombel_id: state.auth.rombelId, grade: getActiveRombel().grade, label: getActiveRombel().label, owner: state.auth.teacherKey, snapshot: d.snapshot };
                            if (d.kelas && d.kelas.snapshot) snapCache[kelas.class_code] = d.kelas.snapshot; else if (d.snapshot) snapCache[kelas.class_code] = d.snapshot; kelas.snapshot = snapCache[kelas.class_code];
                            sejak = d.waktu || sejak; mutiaraMateri(b, url);
                            return palsu({ status: 'ok', teacherKey: kelas.owner || state.auth.teacherKey, teacherSpace: bangunSpace(kelas, d.siswa, d.teman) });
                        }
                    }
                }
                if (b.action === 'syncTeacherDriveBackup' && b.senderRole === 'student') {
                    const k = kred(); const r = Object.values(b.teacherSpace.rombels || {})[0]; const st = r && r.students && r.students[0];
                    if (k && st) { const d = await rpc('siswa_kirim', { p_code: k.code, p_sid: k.sid, p_pin: k.pin, p_data: st }); if (d && d.ok) return palsu({ status: 'ok' }); }
                }
                if (b.action === 'siswaPesanPremium') {
                    const d = await rpc('siswa_pesan_premium', { p_code: b.classCode, p_sid: String(b.studentId), p_pin: String(b.pin), p_sem: b.sem });
                    return palsu(d.ok ? { status: 'ok', pesanan: d.pesanan } : { status: 'error', message: d.error === 'BELUM_DIBUKA' ? 'Pemesanan Premium belum dibuka guru' : d.error === 'SUDAH_PREMIUM' ? 'Premium semester ini sudah aktif' : 'Pesanan gagal' });
                }
            } catch (e) {
                // Supabase gagal: catat lalu lanjut ke Apps Script (jalur cadangan).
                status.viaAppsScript++; status.jalur = 'Apps Script';
                status.terakhirGalat = String((e && e.message) || e);
                lencanaStatus();
            }
        }
        if (b) { status.viaAppsScript++; if (status.jalur !== 'Supabase') status.jalur = 'Apps Script'; }
        return fetchAsli.apply(this, arguments);
    };
    const loginAsli = window.handleStudentLogin;
    window.handleStudentLogin = async function (e) {
        try { kredLogin = { name: document.getElementById('login-st-name').value, pin: cleanInputText(document.getElementById('login-st-pin').value) }; } catch (x) { kredLogin = null; }
        try {
            const hasil = await loginAsli.apply(this, arguments);
            if (state.auth && state.auth.role === 'student') dengarkan();
            return hasil;
        } finally { kredLogin = null; }
    };
    setInterval(() => { if (state.auth.role === 'student' && !document.hidden && !examIsRunning()) { try { refreshStudentFromCloud(); } catch (e) { /* abaikan */ } } }, 8000);

    // ===== REALTIME: perubahan dari perangkat lain dikirim langsung oleh Supabase =====
    // Siswa mendengarkan kelas_revisi (hanya nomor revisi, tanpa data pribadi) lalu menarik
    // data terbaru. Guru mendengarkan siswa + kelas_revisi. Bila realtime gagal, penarikan
    // berkala di bawah tetap berjalan sebagai cadangan.
    let kanal = null, kanalKode = '';
    async function dengarkan() {
        try {
            await ready; if (!sb) return;
            const peran = state.auth && state.auth.role;
            if (peran !== 'student' && peran !== 'teacher') {
                if (kanal) { try { sb.removeChannel(kanal); } catch (e) { /* abaikan */ } kanal = null; kanalKode = ''; }
                return;
            }
            let kode = 'GURU';
            if (peran === 'student') {
                try { kode = String(getLoggedStudent().r.classCode || '').toUpperCase(); } catch (e) { return; }
                if (!kode) return;
            }
            if (kanal && kanalKode === kode) return;
            if (kanal) { try { sb.removeChannel(kanal); } catch (e) { /* abaikan */ } kanal = null; }
            kanalKode = kode;
            kanal = sb.channel('efn-rt-' + kode);
            if (kode === 'GURU') {
                kanal.on('postgres_changes', { event: '*', schema: 'public', table: 'siswa' }, p => {
                    if (p.new && p.new.data) terapkan([{ class_code: p.new.class_code, data: p.new.data }]);
                });
                kanal.on('postgres_changes', { event: '*', schema: 'public', table: 'kelas_revisi' }, () => { tarikGuru(); });
            } else {
                kanal.on('postgres_changes', { event: '*', schema: 'public', table: 'kelas_revisi', filter: 'class_code=eq.' + kode }, () => {
                    if (!examIsRunning()) { try { refreshStudentFromCloud(); } catch (e) { /* abaikan */ } }
                });
            }
            kanal.subscribe(st => {
                status.kanal = st;
                if (st === 'SUBSCRIBED') { status.terhubung = true; status.terakhirOk = new Date().toISOString(); }
                lencanaStatus();
                if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') setTimeout(dengarkan, 5000);
            });
        } catch (e) { /* cadangan: penarikan berkala */ }
    }
    // Tab kembali aktif / jaringan kembali: segarkan langganan dan data
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        dengarkan();
        try { if (state.auth.role === 'teacher') tarikGuru(); else if (state.auth.role === 'student' && !examIsRunning()) refreshStudentFromCloud(); } catch (e) { /* abaikan */ }
    });
    window.addEventListener('online', () => { dengarkan(); });
    setInterval(dengarkan, 10000);

    // ===== GURU =====
    async function masukGuru(email, pin) {
        await ready; if (!sb) return false;
        const password = 'efn!' + pin + '!sb';
        let r = await sb.auth.signInWithPassword({ email, password });
        if (r.error) { r = await sb.auth.signUp({ email, password }); if (r.error || !r.data.session) { try { showToast('Supabase: buka email konfirmasi dari Supabase, lalu masuk lagi. (Aplikasi tetap jalan lewat Apps Script)'); } catch (x) { /* abaikan */ } return false; } }
        return true;
    }
    function terapkan(baris) {
        let ubah = false;
        (baris || []).forEach(x => {
            Object.values(state.teacherSpaces).forEach(sp => Object.values(sp.rombels || {}).forEach(r => {
                if (String(r.classCode || '').toUpperCase() !== String(x.class_code).toUpperCase()) return;
                const i = (r.students || []).findIndex(s => String(s.id) === String(x.data.id));
                if (i < 0) { r.students.push(x.data); hashSiswa[x.class_code + '|' + x.data.id] = JSON.stringify(x.data); ubah = true; return; }
                const gabung = mergeStudentRecords(r.students[i], x.data);
                if (JSON.stringify(gabung) !== JSON.stringify(r.students[i])) { r.students[i] = gabung; ubah = true; }
                hashSiswa[x.class_code + '|' + x.data.id] = JSON.stringify(gabung);
            }));
        });
        if (ubah) { try { persist(); const f = document.activeElement; if (!(f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) && typeof activeModuleId !== 'undefined' && ['premium', 'daftar-nilai'].includes(activeModuleId)) renderWorkspace(activeModuleId); } catch (e) { /* abaikan */ } }
    }
    async function tarikGuru() {
        if (state.auth.role !== 'teacher') return;
        try { const d = await rpc('guru_tarik', { p_sejak: sejak }); catatJam(d.waktu); sejak = d.waktu; terapkan(d.siswa); } catch (e) { /* coba lagi nanti */ }
    }
    async function dorongGuru() {
        if (state.auth.role !== 'teacher') return;
        const sp = getActiveSpace();
        const snap = { profile: Object.assign({}, sp.profile, { waGuru: undefined }), curriculum: sp.curriculum, exams: sp.exams, premium: sp.premium, kktp: sp.kktp, bonusRemedial: sp.bonusRemedial, activeSemester: sp.activeSemester, interaktifEdits: sp.interaktifEdits };
        const hs = JSON.stringify(snap);
        for (const r of Object.values(sp.rombels || {})) {
            const code = String(r.classCode || '').toUpperCase(); if (!code) continue;
            const ubah = (r.students || []).filter(s => hashSiswa[code + '|' + s.id] !== JSON.stringify(s));
            const adaSnap = hashSnap[code] !== hs;
            const hilang = Object.keys(hashSiswa).filter(k => k.startsWith(code + '|') && !(r.students || []).some(s => k === code + '|' + s.id)).map(k => k.split('|')[1]);
            if (!ubah.length && !adaSnap && !hilang.length) continue;
            try {
                await rpc('guru_simpan', { p: { class_code: code, rombel_id: r.id, grade: r.grade, label: r.label, snapshot: adaSnap ? JSON.parse(hs) : {}, siswa: ubah.map(s => Object.assign({}, s)), hapus: hilang } });
                ubah.forEach(s => { hashSiswa[code + '|' + s.id] = JSON.stringify(s); }); hilang.forEach(id => delete hashSiswa[code + '|' + id]); hashSnap[code] = hs;
            } catch (e) { /* Apps Script tetap menyimpan; coba lagi sinkron berikutnya */ }
        }
    }
    const syncAsli = window.syncTeacherToCloud;
    // Urutan akses data: Supabase lebih dulu (cepat, realtime), lalu Apps Script tetap
    // dipanggil sebagai cadangan sehingga tidak ada perubahan yang hilang bila Supabase mati.
    window.syncTeacherToCloud = async function () {
        try { await dorongGuru(); } catch (e) { /* lanjut ke Apps Script */ }
        return syncAsli.apply(this, arguments);
    };
    const loginGuruAsli = window.handleTeacherLogin;
    window.handleTeacherLogin = async function (e) {
        let email = '', pin = ''; try { email = normalizeStr(document.getElementById('login-tc-email').value); pin = cleanInputText(document.getElementById('login-tc-pin').value); } catch (x) { /* abaikan */ }
        const hasil = await loginGuruAsli.apply(this, arguments);
        if (state.auth.role === 'teacher') { masukGuru(email, pin).then(ok => { if (ok) mulaiGuru(); }); }
        return hasil;
    };
    async function mulaiGuru() {
        if (sesiGuru) return; sesiGuru = true;
        await tarikGuru(); await dorongGuru();
        dengarkan();
        setInterval(tarikGuru, 10000);
    }
    // sesi guru yang tersimpan: lanjutkan otomatis setelah halaman dimuat ulang
    setTimeout(async function cek() {
        try { await ready; if (sb && state.auth.role === 'teacher') { const s = await sb.auth.getSession(); if (s.data.session) return mulaiGuru(); } } catch (e) { /* abaikan */ }
        setTimeout(cek, 3000);
    }, 3000);
})();
