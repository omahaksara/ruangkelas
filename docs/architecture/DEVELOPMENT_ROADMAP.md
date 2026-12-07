# Development Roadmap

**Status: Dirancang · 7 Desember 2026**

Fase berurutan. Setiap fase berakhir dengan laporan perubahan, bukti tes, batasan, dan keputusan lanjut. Tidak ada fitur yang dianggap berjalan hanya karena file dibuat.

| Fase | Ruang lingkup | Kriteria selesai |
|---|---|---|
| 0 | Audit statis repo, kontrak data, branch, 9 dokumen | Semua file relevan ditinjau; batas sistem jelas; tidak ada perubahan aplikasi lama |
| 1 | Shell PWA statis, Command Center mock, settings, IndexedDB, export/restore | Offline UI; data tetap setelah reload; ekspor/pulihkan diuji; root app tidak berubah |
| 2 | Worker, login pemilik, Gemini adapter | Token diverifikasi; secret tidak di klien; batas input/rate diuji; satu request berhasil |
| 3 | Planner/runner, 4 agen konfigurasi, job checkpoint, call budget | Job multi-step dapat pause/resume; schema validation dan batas panggilan diuji |
| 4 | Project memory, Approval Center, Activity Log | Proyek bisa dilanjutkan; operasi sensitif tertahan sampai disetujui |
| 5 | Drive backup opsional, kemudian Sheets bila diperlukan | OAuth scope minimum; backup/restore lintas sesi; token tidak bocor |
| 6 | Provider tambahan/fallback opt-in | Routing dapat diganti; provider berbayar tetap mati secara default |
| 7 | Education Studio bridge baca-saja, lalu Writing/Research | Hanya melalui API resmi; tidak menulis store lama; data siswa tidak dikirim |
| 8 | Automasi terjadwal terbatas | Hanya tugas ringan, dengan batas dan persetujuan; tidak mengklaim agen 24/7 |

## Fase 0 — hasil audit statis

Repository `omahaksara/ruangkelas` adalah repository publik, default branch `main`, GitHub Pages, HTML/CSS/JavaScript tanpa build. `index.html` memuat `assets/kurikulum-kelas6.js`, `assets/app.js`, dan `assets/laboratorium.js`.

File yang ditinjau: README, index, app.js, styles.css, kurikulum-kelas6.js, laboratorium.js, ARSITEKTUR.md, ROADMAP.md, PETA-EKOSISTEM.md, dan workflow quality. Branch dan 10 commit terbaru juga diperiksa secara statis.

Key localStorage lama yang ditemukan: `ruangkelas-data-v1`, `ruangkelas-curriculum-local-v1`, `ruangkelas-bank-soal-v1`, `ruangkelas-lab-score-v1`, dan `ruangkelas-dark`. Ada backup penuh yang mengekspor semua key berawalan `ruangkelas-`; Kelasku tidak boleh ikut campur.

`window.RuangKelasData` menyediakan API baca-saja. Store utama mengandung identitas sekolah/guru bawaan dalam kode dan data siswa lokal. Karena repo publik, jangan menaruh data nyata dalam source atau fixture. Tinjau data identitas default sebelum penggunaan publik lebih luas; perubahan identitas bukan bagian Fase 0.

Workflow `.github/workflows/quality.yml` saat ini memeriksa sintaks `assets/app.js` dan beberapa UI wiring. Workflow belum membuktikan tes browser end-to-end, kontrak data, keamanan, atau deployment berhasil.

**Belum dilakukan:** browser smoke test, uji perangkat HP, verifikasi deployment langsung, simulasi restore dari data browser, secret scanning khusus Kelasku, atau tes Worker (karena Worker belum ada). Audit statis bukan bukti semua fitur berjalan.

## Gerbang persetujuan

Fase 1 hanya dimulai setelah rancangan disetujui. Perubahan root RuangKelas, migrasi data, sinkronisasi data siswa, aktivasi API berbayar, dan penggabungan repo memerlukan keputusan terpisah.
