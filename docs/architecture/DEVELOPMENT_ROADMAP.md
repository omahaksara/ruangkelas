# Development Roadmap

**Status: shell + platform foundation + Project Hub + Project Memory/Artifact Library + Activity Timeline + Approval Center pada PR #12 (draft) · 7 Desember 2026**

Fase berurutan. Setiap fase berakhir dengan laporan perubahan, bukti tes, batasan, dan keputusan lanjut. Tidak ada fitur yang dianggap berjalan hanya karena file dibuat.

| Fase | Ruang lingkup | Kriteria selesai |
|---|---|---|
| 0 | Audit statis repo, kontrak data, branch, 9 dokumen | Batas sistem jelas; aplikasi lama tidak berubah |
| 1 | Shell PWA, Command Center lokal, IndexedDB, ekspor/pulihkan | Browser mobile/desktop, persistensi reload, ekspor/pulihkan, dan offline runtime diuji |
| 1.5 | Studio registry, provider catalog, API contract, job state machine | Core tests dan CI lulus; runtime browser diverifikasi |
| 2 | Worker, login pemilik, provider adapter pertama | Auth, secret, batas input, rate limit, dan request dummy diuji |
| 3 | Planner/runner, agent roles, job checkpoint, call budget | AI planner nyata, job multi-langkah dapat pause/resume dengan batas eksekusi |
| 4 | Project memory, Approval Center, Activity Log | Memori/artefak per proyek, timeline lokal, dan Approval Center lokal tersedia; belum ada eksekusi aksi |
| 5 | Drive backup opsional, kemudian Sheets bila diperlukan | OAuth scope minimum; backup/restore lintas sesi diuji |
| 6 | Provider tambahan/fallback opt-in | Provider dapat diganti; tidak ada paid fallback otomatis |
| 7 | Education Studio bridge baca-saja, lalu Writing/Research | Integrasi melalui API resmi; store lama tidak ditulis; data siswa tidak dikirim |
| 8 | Automasi terjadwal terbatas | Tugas ringan dengan batas dan persetujuan; tanpa klaim agen 24/7 |

## Progres yang sudah memiliki bukti\n\n| AI Runtime lokal | Kontrak dan mock test di PR #12 | Template planner, provider adapter interface, batas 8 langkah/4 panggilan/40.000 karakter/2.048 token, pembatalan, tool allowlist dan approval ID; belum ada provider live, UI runner, atau deployment |

| Bagian | Status | Bukti / batasan |
|---|---|---|
| Blueprint platform | Terdokumentasi | Domain model, API versioning, keamanan, klasifikasi data, approval, lifecycle pekerjaan, provider adapters, dan roadmap; bukan bukti runtime |
| Studio launcher | Implementasi awal di PR #12 | Tujuh studio tampil dari registry; pilihan disimpan di `kelasku-settings-v1`; pekerjaan baru merekam studio asal |
| Project Hub | Implementasi awal di PR #12 | Proyek dapat ditautkan ke URL repository GitHub; URL divalidasi; pemilihan proyek aktif memakai satu transaksi IndexedDB; Kelasku belum mengakses repo |
| Project Memory & Artifact Library | Implementasi awal di PR #12 | Catatan/keputusan/referensi dan ringkasan/tautan artefak tersimpan per projectId; filter mengikuti proyek aktif; belum ada attachment, pencarian semantik, atau retrieval AI |
| IndexedDB & backup | Migrasi skema v3 di PR #12 | Store `memory`, `artifacts`, dan `approvals` ditambahkan tanpa menghapus store lama; restore menerima backup v1, v2, dan v3; migrasi browser nyata belum diuji |
| Approval Center lokal | Implementasi awal di PR #12 | Permintaan aksi per proyek, uraian dampak, keputusan pemilik, state machine terminal; belum menjalankan aksi AI/GitHub/eksternal dan belum ada autentikasi pemilik |\n| Activity Timeline & record editing | Implementasi awal di PR #12 | Catatan/artefak dapat diubah; event baru ditautkan ke projectId dan timeline menampilkan 30 aktivitas terbaru; belum menjadi audit log tahan manipulasi |
| Job Manager lokal | Implementasi awal di PR #12 | Pekerjaan dapat masuk antrean lokal, dibatalkan, dan dikembalikan ke antrean melalui state machine; belum ada runner/AI yang mengeksekusi antrean |
| Provider/core contracts | Implementasi awal di PR #12 | Registry provider, validasi request, state transition, dan tes kontrak |
| CI PR #12 | Lulus pada head `bce6976` | Kelasku foundation run `47811177677` dan RuangKelas quality run `47811177657` sukses; validasi sintaks, static shell/core contracts, dan wiring lulus |
| Browser dan perangkat | Belum diuji | Belum ada smoke test HP/desktop, migrasi IndexedDB nyata, persistensi runtime, instalasi PWA, atau offline runtime |
| Worker Gemini | Scaffold kode | Belum dideploy; belum ada OAuth UI, secret, atau request provider |
| Autentikasi dan kuota runtime | Belum diuji | Verifikasi token statis; belum ada uji Google OAuth/Cloudflare atau meter kuota aktual |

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
