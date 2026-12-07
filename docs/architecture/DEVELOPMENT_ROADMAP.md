# Development Roadmap

**Status: Fase 1 shell terpasang di main · 7 Desember 2026**

Fase berurutan. Setiap fase berakhir dengan laporan perubahan, bukti tes, batasan, dan keputusan lanjut. Tidak ada fitur yang dianggap berjalan hanya karena file dibuat.

| Fase | Ruang lingkup | Kriteria selesai |
|---|---|---|
| 0 | Audit statis repo, kontrak data, branch, 9 dokumen | Audit statis terdokumentasi; batas sistem jelas; tidak ada perubahan aplikasi lama |
| 1 | Shell PWA statis, Command Center mock, settings, IndexedDB, export/restore | Build Pages berhasil; browser mobile/desktop, persistensi reload, ekspor/pulihkan, dan offline diuji |
| 2 | Worker, login pemilik, Gemini adapter | Token diverifikasi; secret tidak di klien; batas input/rate diuji; satu request berhasil |
| 3 | Planner/runner, 4 agen konfigurasi, job checkpoint, call budget | Job multi-step dapat pause/resume; schema validation dan batas panggilan diuji |
| 4 | Project memory, Approval Center, Activity Log | Proyek bisa dilanjutkan; operasi sensitif tertahan sampai disetujui |
| 5 | Drive backup opsional, kemudian Sheets bila diperlukan | OAuth scope minimum; backup/restore lintas sesi; token tidak bocor |
| 6 | Provider tambahan/fallback opt-in | Routing dapat diganti; provider berbayar tetap mati secara default |
| 7 | Education Studio bridge baca-saja, lalu Writing/Research | Hanya melalui API resmi; tidak menulis store lama; data siswa tidak dikirim |
| 8 | Automasi terjadwal terbatas | Hanya tugas ringan, dengan batas dan persetujuan; tidak mengklaim agen 24/7 |

## Progres yang sudah memiliki bukti

| Bagian | Status | Bukti / batasan |
|---|---|---|
| Dokumen arsitektur (Fase 0) | Selesai sebagai dokumen | 9 dokumen ada di `docs/architecture/`; ini bukan audit runtime menyeluruh |
| Shell Kelasku (Fase 1) | Terpasang di `main` | PR #7 digabung; file baru berada di `kelasku/`; aplikasi RuangKelas root tidak dipindah |
| Pemeriksaan otomatis | Lulus pada commit shell | Workflow Kelasku foundation dan RuangKelas quality lulus |
| GitHub Pages | Build/deployment workflow sukses | Run #159 sukses untuk commit `14765ef`; akses URL dari alat pemeriksa eksternal belum terkonfirmasi |
| Browser dan perangkat | Belum diuji | Belum ada bukti smoke test HP/desktop, instalasi PWA, atau offline runtime |
| Integrasi AI dan Worker | Belum dimulai | Tidak ada API key, request AI, login, atau biaya aktif |

## Fase 0 — batas audit statis

Repository `omahaksara/ruangkelas` adalah repository publik, default branch `main`, GitHub Pages, HTML/CSS/JavaScript tanpa build. Aplikasi lama berada di root; Kelasku ditambahkan sebagai subfolder terpisah.

Key localStorage lama yang harus dilindungi antara lain `ruangkelas-data-v1`, `ruangkelas-curriculum-local-v1`, `ruangkelas-bank-soal-v1`, `ruangkelas-lab-score-v1`, dan `ruangkelas-dark`. Kelasku memakai IndexedDB `kelasku-workspace` dan key setting `kelasku-settings-v1`; tidak boleh membaca atau menulis key lama.

`window.RuangKelasData` adalah rencana jembatan baca-saja untuk fase integrasi berikutnya. Store lama dapat berisi identitas sekolah/guru dan data siswa lokal. Jangan menaruh data nyata dalam source, fixture, issue, atau prompt AI. Pengiriman data siswa ke layanan AI tetap nonaktif secara default.

**Batas bukti:** audit kode dan pemeriksaan otomatis tidak membuktikan semua fitur berjalan di browser. URL Pages belum dapat diverifikasi secara independen di sesi pemeriksaan ini. Belum dilakukan browser smoke test, uji HP, simulasi restore dari data browser, secret scanning khusus Kelasku, atau tes Worker.

## Gerbang sebelum Fase 2

Jangan menyalakan Worker atau mengirim request AI sebelum shell lolos uji browser dasar dan desain autentikasi pemilik ditinjau. Gemini free tier harus diperiksa berdasarkan dokumentasi resmi terbaru sebelum integrasi; kuota dapat berubah dan tidak boleh ada billing otomatis. GPT/Claude API tetap nonaktif sampai pemilik memilihnya secara eksplisit.

Perubahan root RuangKelas, migrasi data, sinkronisasi data siswa, aktivasi API berbayar, dan penggabungan repo memerlukan keputusan terpisah.
