# Data and Storage

**Status: Dirancang · 7 Desember 2026**

## Sumber data Kelasku

IndexedDB adalah penyimpanan utama lokal untuk proyek, job, artefak, ringkasan memori, antrean, dan log. localStorage hanya untuk preferensi kecil. Format ekspor JSON tersedia sejak MVP sebelum sinkronisasi cloud dibuat.

## Namespace lama yang dilindungi

Audit kode menemukan key RuangKelas berikut:

| Key | Fungsi |
|---|---|
| `ruangkelas-data-v1` | store utama siswa, profil/periode, absensi, jurnal, nilai, rapor, pembinaan, dan data workspace |
| `ruangkelas-curriculum-local-v1` | TP tambahan dan pemetaan kurikulum lokal |
| `ruangkelas-bank-soal-v1` | Bank Soal Digital |
| `ruangkelas-lab-score-v1` | skor Laboratorium Media |
| `ruangkelas-dark` | preferensi tema |

Semua key dengan prefix `ruangkelas-` dianggap milik aplikasi lama. Kelasku tidak boleh menghapus, menimpa, menggabungkan, atau memigrasikannya. Daftar di atas adalah hasil audit statis saat ini; tes runtime harus memeriksa key aktual di browser.

## Kontrak Education Studio

`window.RuangKelasData` menyediakan API baca-saja:

- `getSnapshot()`
- `getStudents(options)`
- `getStudent(idOrKey)`
- `getActivePeriod()`
- `getCurriculum()`
- `subscribe(callback)`

API mengembalikan salinan data dan event perubahan hanya membawa metadata ringkas. Integrasi Kelasku wajib memanggil API ini, tidak membaca/mengubah object internal atau localStorage secara langsung. Jangan mengirim data siswa ke provider AI.

## Skema Kelasku

Semua record memiliki `schemaVersion`, ID stabil, `createdAt`, dan `updatedAt` bila relevan. Rekomendasi entitas:

- Project: id, title, goal, status, summary, timestamps.
- Job: id, projectId, instruction, status, plan, currentStep, retryCount.
- Step: id, jobId, agentId, status, dependencies, inputRefs, outputRef, acceptanceCriteria.
- Artifact: id, projectId, jobId, type, title, contentRef, provenance, timestamps.
- Activity: id, projectId, actor, action, provider, usage, approvalRef, timestamp.
- MemorySummary: projectId, version, content, sourceArtifactIds, updatedAt.

Simpan artefak besar sebagai Blob di IndexedDB, bukan localStorage. Terapkan batas ukuran, validasi MIME, dan penanganan kuota storage.

## Backup dan restore

- Ekspor proyek/semua data Kelasku ke JSON/arsip yang terversi.
- Restore dimulai dengan preview jumlah proyek, job, artefak, versi skema, dan konflik.
- Restore tidak boleh menyentuh database atau key RuangKelas.
- Buat backup sebelum migrasi; migrasi harus aditif dan idempotent.
- Sediakan ekspor manual walau Drive tidak terhubung.

## Google Drive dan Sheets

Pilih salah satu pola Drive setelah kebutuhan jelas:
- `drive.appdata`: file aplikasi tersembunyi di folder appDataFolder, tidak terlihat sebagai file biasa di Drive.
- `drive.file`: akses terbatas pada file yang dibuat/dipilih melalui aplikasi.

Keduanya bukan scope yang dapat dipertukarkan. Google Sheets hanya untuk data tabular yang memang memerlukan tampilan/rekap; bukan database utama job/artefak. OAuth identity token untuk identitas pemilik berbeda dari OAuth access token untuk Google APIs.

## Sinkronisasi

Sinkronisasi ditunda. Saat kelak dibangun, gunakan ID proyek dan revisi/version number; simpan versi sebelumnya sebelum konflik diselesaikan. Last-write-wins hanya boleh dipakai dengan peringatan dan backup, bukan untuk data sensitif atau perubahan yang tidak dapat digabung.
