# Repository Structure

**Status: Dirancang · 7 Desember 2026**

## Aturan

Tidak memindahkan atau mengganti file lama. Struktur berikut adalah target aditif; direktori yang belum dibuat tidak boleh dianggap sudah tersedia.

```text
/
├── index.html
├── assets/
│   ├── app.js
│   ├── styles.css
│   ├── kurikulum-kelas6.js
│   └── laboratorium.js
├── docs/
│   ├── ARSITEKTUR.md
│   ├── ROADMAP.md
│   ├── PETA-EKOSISTEM.md
│   └── architecture/
│       ├── SYSTEM_OVERVIEW.md
│       ├── TECHNICAL_ARCHITECTURE.md
│       ├── REPOSITORY_STRUCTURE.md
│       ├── AI_MULTI_AGENT_DESIGN.md
│       ├── DATA_AND_STORAGE.md
│       ├── SECURITY_AND_PERMISSIONS.md
│       ├── INTEGRATION_MAP.md
│       ├── DEVELOPMENT_ROADMAP.md
│       └── DECISIONS.md
├── kelasku/
│   ├── index.html
│   ├── manifest.json
│   ├── service-worker.js
│   ├── core/
│   │   ├── command-center/
│   │   ├── orchestrator/
│   │   ├── projects/
│   │   ├── memory/
│   │   ├── permissions/
│   │   ├── activity/
│   │   └── storage/
│   ├── ai/
│   │   ├── providers/
│   │   ├── agents/
│   │   ├── router.js
│   │   └── quota.js
│   ├── integrations/
│   │   ├── google/
│   │   └── github/
│   └── studios/
│       └── education/
├── cloud/
│   └── worker/
└── tests/
```

## Batas tanggung jawab

- `/` dan `assets/`: aplikasi RuangKelas yang sudah ada.
- `kelasku/`: semua UI dan logika shell baru. Semua storage key Kelasku memakai prefix `kelasku-`.
- `cloud/worker/`: kode Worker dan konfigurasi non-secret. Secret hanya melalui secret manager.
- `tests/`: kontrak data, unit test, security test, dan smoke test.
- `docs/architecture/`: dokumen desain, bukan bukti fitur berjalan.

## Aturan path dan hosting

GitHub Pages menyajikan repository sebagai subpath. Jangan memakai path absolut `/assets/...` untuk asset Kelasku karena dapat menunjuk ke root domain, bukan repository. Gunakan URL relatif yang telah diuji dari lokasi deployment aktual.

Karena root dan `/kelasku/` berada pada origin yang sama, localStorage berbagi namespace lintas path. Prefix wajib dan tidak boleh menghapus atau menimpa key aplikasi lama. IndexedDB memakai nama database Kelasku sendiri.

## Aturan kontribusi

- Kerja di branch fitur/dokumentasi; jangan commit langsung ke `main`.
- PR harus mencantumkan file berubah, alasan, tes yang dijalankan, hasil, dan batasan.
- Tidak memasukkan data pribadi, fixture siswa nyata, token, API key, OAuth secret, atau dump browser.
- Jangan mengubah workflow lama sebelum memahami trigger dan hasil CI yang ada.
