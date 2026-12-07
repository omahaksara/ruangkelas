# Development Roadmap

**Status: shell awal + blueprint platform + core contracts pada branch pengembangan · 7 Desember 2026**

Fase berurutan. Setiap fase berakhir dengan laporan perubahan, bukti tes, batasan, dan keputusan lanjut. Tidak ada fitur yang dianggap berjalan hanya karena file dibuat.

| Fase | Ruang lingkup | Kriteria selesai |
|---|---|---|
| 0 | Audit statis repo, kontrak data, branch, 9 dokumen | Audit statis terdokumentasi; batas sistem jelas; tidak ada perubahan aplikasi lama |
| 1 | Shell PWA statis, Command Center mock, settings, IndexedDB, export/restore | Struktur tersedia; browser mobile/desktop, persistensi reload, ekspor/pulihkan, dan offline runtime masih perlu diuji |
| 1.5 | Studio registry, provider catalog, API request contract, job state machine | Core contracts dan studio launcher tersedia pada branch; CI PR #12 lulus, browser runtime belum diuji |
| 2 | Worker, login pemilik, Gemini adapter | Token diverifikasi; secret tidak di klien; batas input/rate diuji; satu request berhasil |
| 3 | Planner/runner, 4 agen konfigurasi, job checkpoint, call budget | Job multi-step dapat pause/resume; schema validation dan batas panggilan diuji |
| 4 | Project memory, Approval Center, Activity Log | Proyek bisa dilanjutkan; operasi sensitif tertahan sampai disetujui |
| 5 | Drive backup opsional, kemudian Sheets bila diperlukan | OAuth scope minimum; backup/restore lintas sesi; token tidak bocor |
| 6 | Provider tambahan/fallback opt-in | Routing dapat diganti; provider berbayar tetap mati secara default |
| 7 | Education Studio bridge baca-saja, lalu Writing/Research | Hanya melalui API resmi; tidak menulis store lama; data siswa tidak dikirim |
| 8 | Automasi terjadwal terbatas | Hanya tugas ringan, dengan batas dan persetujuan; tidak mengklaim agen 24/7 |

## Progres yang sudah memiliki bukti

| Blueprint platform Kelasku | Ditambahkan pada branch pengembangan | Kontrak domain, API versioning, keamanan, data classification, approval, job lifecycle, provider adapters, dan urutan implementasi terdokumentasi; belum berarti semua runtime tersedia |
| Core contracts dan studio launcher | Ditambahkan pada branch pengembangan | Registry studio/provider, validasi request, state transition, pemilihan konteks studio lokal, dan unit checks tersedia; CI PR #12 lulus, runtime browser belum diverifikasi |

| Bagian | Status | Bukti / batasan |
| Studio launcher | Implementasi awal pada branch PR #12 | Tujuh studio tampil dari registry; pemilihan studio disimpan di `kelasku-settings-v1`; pekerjaan baru merekam studio asal; belum menjalankan AI atau mengubah modul pendidikan lama |
| CI PR #12 | Lulus | Kelasku foundation run #49 dan RuangKelas quality run #196 sukses pada head `2008315`; browser runtime belum diuji |
|---|---|---|
| Dokumen arsitektur (Fase 0) | Selesai sebagai dokumen | 9 dokumen ada di `docs/architecture/`; bukan audit runtime menyeluruh |
| Shell Kelasku (Fase 1) | Terpasang di `main` | PR #7 dan #8 digabung; shell berada di `kelasku/`; aplikasi RuangKelas root tidak dipindah |
| Pemeriksaan otomatis shell | Lulus | Workflow Kelasku foundation dan RuangKelas quality lulus pada commit shell dan perbaikan |
| GitHub Pages | Build/deployment workflow sukses | Run #159 sukses untuk commit `14765ef`; deployment untuk commit terbaru perlu dicek lagi |
| Browser dan perangkat | Belum diuji | Belum ada smoke test HP/desktop, instalasi PWA, persistensi runtime, atau offline runtime |
| Worker Gemini (Fase 2) | Scaffold kode dan kontrak tes ada di `worker/` | PR #9 digabung; Worker belum dideploy, belum ada OAuth UI, belum ada secret, dan belum ada request Gemini |
| Pemeriksaan Worker | Lulus di CI | Workflow `Kelasku Worker checks` dan pemeriksaan sintaks lulus pada PR #9 |
| Autentikasi dan kuota runtime | Belum diuji | Verifikasi token baru diuji secara statis; belum ada pengujian Google OAuth/Cloudflare; quota endpoint bukan meter kuota aktual |

## Fase 0 — batas audit statis

Repository `omahaksara/ruangkelas` adalah repository publik, default branch `main`, GitHub Pages, HTML/CSS/JavaScript tanpa build. Aplikasi lama berada di root; Kelasku ditambahkan sebagai subfolder terpisah.

Key localStorage lama yang harus dilindungi antara lain `ruangkelas-data-v1`, `ruangkelas-curriculum-local-v1`, `ruangkelas-bank-soal-v1`, `ruangkelas-lab-score-v1`, dan `ruangkelas-dark`. Kelasku memakai IndexedDB `kelasku-workspace` dan key setting `kelasku-settings-v1`; tidak boleh membaca atau menulis key lama.

`window.RuangKelasData` adalah rencana jembatan baca-saja untuk fase integrasi berikutnya. Store lama dapat berisi identitas sekolah/guru dan data siswa lokal. Jangan menaruh data nyata dalam source, fixture, issue, atau prompt AI. Pengiriman data siswa ke layanan AI tetap nonaktif secara default.

## Fase 2 — batas scaffold Worker

Worker di `worker/src/index.js` menyediakan rancangan endpoint `/healthz`, `/v1/quota`, dan `/v1/llm`. Login memakai verifikasi Google ID token RS256 dan allowlist email pemilik. Gemini API key dibaca hanya dari Cloudflare Secret. CORS dibatasi ke origin GitHub Pages; body/prompt dibatasi; 429 tidak di-retry.

**Ini belum merupakan layanan aktif.** Belum ada login UI, rate limit global, quota metering, audit log persisten, atau pengujian deployment. System instruction bukan DLP dan tidak bisa menjamin prompt bebas data pribadi. Worker Free memiliki batas CPU 10 ms per request; verifikasi RSA harus diuji pada runtime nyata. Jika melebihi batas, jangan aktifkan paket berbayar otomatis.

Gemini API Free cocok hanya untuk uji tugas umum yang telah disamarkan. Jangan kirim data siswa, identitas, nilai, catatan konseling, atau dokumen sekolah pribadi. Kuota aktual dikelola provider; endpoint `/v1/quota` tidak mengukur angka penggunaan.

## Gerbang sebelum aktivasi Worker

Sebelum deploy: pemilik harus mengonfigurasi Google OAuth Web Client, Worker Cloudflare, allowlist email, model Gemini yang tersedia, dan `GEMINI_API_KEY` sebagai Secret. Tidak satu pun nilai rahasia boleh masuk repo atau frontend. Setelah deploy, uji token invalid, akun non-pemilik, origin asing, body berlebih, 429, dan satu prompt dummy. Jangan menghubungkan UI sebelum tes tersebut lulus.

Perubahan root RuangKelas, migrasi data, sinkronisasi data siswa, aktivasi API berbayar, dan penggabungan repo memerlukan keputusan terpisah.
