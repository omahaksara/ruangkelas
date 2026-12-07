# Technical Architecture

**Status: Dirancang · 7 Desember 2026**

## Prinsip teknis

- Pertahankan aplikasi root dan cara kerjanya yang sekarang.
- Shell baru memakai JavaScript ES modules tanpa bundler pada tahap awal.
- Tidak menambah framework, database server, atau dependensi build tanpa keputusan tertulis.
- Semua modul baru berada di namespace dan direktori Kelasku.
- Kegagalan jaringan/provider tidak boleh menghilangkan job atau artefak lokal.

## Lapisan

1. **UI shell**: Command Center, daftar proyek, detail job, Approval Center, Activity Log, Settings.
2. **Browser core**: planner, validator, scheduler, job runner, project memory, permissions, storage adapters.
3. **Provider adapters**: kontrak generik untuk Gemini dan provider opsional.
4. **Worker gateway**: autentikasi, validasi request, penyimpanan secret provider, hard limits, adapter HTTP. Tidak menyimpan isi prompt.
5. **Storage**: IndexedDB sebagai sumber data lokal Kelasku; ekspor/impor JSON; Drive/Sheets opsional.
6. **Studio bridges**: integrasi modular dengan aplikasi yang sudah ada tanpa mengambil alih store-nya.

## Alur satu instruksi

1. Pemilik mengirim instruksi dan memilih proyek atau membuat proyek baru.
2. Planner menghasilkan rencana terstruktur dengan tujuan, langkah, agen, dependensi, kriteria selesai, tools yang diperlukan, dan estimasi panggilan.
3. Validator memeriksa skema, jumlah langkah, batas panggilan, dan izin.
4. UI menampilkan rencana dan estimasi. Langkah berisiko menunggu persetujuan.
5. Runner mengeksekusi langkah sesuai dependensi; hasil setiap langkah disimpan sebagai artefak.
6. Auditor memeriksa artefak terhadap kriteria penerimaan. Maksimal satu siklus perbaikan otomatis.
7. Hasil akhir disajikan sebagai draf; pemilik menerima, mengubah, atau menolak.

## Orkestrasi dan kelanjutan

Orkestrator berjalan di browser. Satu job terdiri dari langkah kecil dengan status eksplisit: `queued`, `ready`, `running`, `waiting_approval`, `paused`, `failed`, `completed`, atau `cancelled`. Sebelum dan sesudah panggilan jaringan, runner menyimpan checkpoint. Jika tab ditutup, job tidak berjalan di latar; ketika Kelasku dibuka lagi, pengguna dapat melanjutkan dari checkpoint terakhir.

Paralelisme dimatikan pada MVP. Aktifkan hanya setelah batas kuota, dependensi, dan penanganan race diuji.

## Worker: batas kemampuan

Worker adalah gateway request-response, bukan server agen yang selalu hidup. Ia tidak boleh menerima instruksi bebas untuk mengeksekusi kode. Endpoint awal yang dirancang:

- `POST /v1/llm`: validasi pemilik, provider/model allowlist, ukuran input, batas output, lalu panggil provider.
- `GET /v1/healthz`: status layanan tanpa membocorkan konfigurasi.
- `GET /v1/quota`: hanya estimasi/counter yang benar-benar tersedia; tandai data perkiraan.

**Koreksi penting:** Worker yang benar-benar stateless tidak dapat menjamin kuota harian lintas perangkat. Penghitung browser hanya estimasi dan dapat dihapus. Jika hard quota lintas perangkat dibutuhkan, fase implementasi harus memilih penyimpanan counter server-side (misalnya Cloudflare Durable Objects/KV) dan memverifikasi batas gratisnya saat itu. Jangan menyebut kuota sebagai enforcement sebelum mekanisme server diuji.

## PWA dan path GitHub Pages

Shell berada di `/kelasku/`. Manifest, asset URL, start URL, dan service-worker scope harus menggunakan path relatif/subpath yang benar untuk GitHub Pages. Service worker hanya meng-cache shell assets versi tertentu; jangan cache request AI, token, file pribadi, atau respons Google API. Cache lama harus punya strategi versi dan pembersihan yang aman.

## Keputusan yang belum final

- Strategi stream response vs JSON biasa: mulai JSON biasa untuk mengurangi kompleksitas.
- Library validasi skema: mulai validator kecil yang diuji; jangan memasukkan dependency besar tanpa kebutuhan.
- Worker quota persistence: diputuskan setelah cek batas Cloudflare terbaru.
- Sinkronisasi cloud: ditunda setelah ekspor/pulihkan lokal terbukti.
