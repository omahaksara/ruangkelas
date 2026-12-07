# Kelasku — System Overview

**Status: Dirancang · 7 Desember 2026**  
**Ruang lingkup:** workspace AI pribadi pemilik, bukan SaaS publik dan bukan pengganti RuangKelas.

## Tujuan

Kelasku adalah shell kerja pribadi yang menerima instruksi bahasa alami, mengubahnya menjadi rencana yang dapat diperiksa, menjalankan langkah melalui model AI dan alat yang diizinkan, menyimpan artefak per proyek, lalu meminta pemeriksaan sebelum hasil dianggap selesai.

Kelasku bukan satu chatbot besar. Ia terdiri dari Command Center, manajer proyek, orkestrator, konfigurasi agen, penyimpanan, izin, log aktivitas, dan studio modular.

## Hubungan dengan RuangKelas

Aplikasi yang sekarang berada di root repository tetap menjadi **Education Studio**. Kelasku dibangun terpisah di `/kelasku/`; tidak memindahkan atau menulis ulang `index.html`, `assets/`, atau penyimpanan lama. Integrasi awal bersifat baca-saja melalui `window.RuangKelasData` setelah kontrak tersebut diuji.

## Pengguna dan prinsip

- Satu pemilik; tidak ada pendaftaran publik atau multi-tenant pada fase pribadi.
- Online-first dan dapat dipasang sebagai PWA; komputer lokal bukan prasyarat.
- Target biaya Rp0. Tidak ada billing otomatis atau ketergantungan wajib pada provider berbayar.
- Provider dapat diganti melalui adapter; Gemini adalah kandidat utama, bukan asumsi kuota tanpa batas.
- AI menghasilkan draf dan rekomendasi. Pemilik tetap menyetujui tindakan penting.
- Data siswa tidak dikirim ke AI atau cloud baru secara default.
- Semua pekerjaan penting dapat diekspor dan dipulihkan.

## Diagram konteks

```text
Pemilik (HP / desktop)
       |
       v
Kelasku Shell (GitHub Pages, /kelasku/)
  Command Center · Projects · Approvals · Activity Log
       |
       +--> Browser Orchestrator --> Provider adapter --> Cloudflare Worker
       |                                                  |--> Gemini (utama)
       |                                                  |--> GPT/Claude (opsional)
       |
       +--> IndexedDB + ekspor JSON
       +--> Google Drive/Sheets (opsional, setelah OAuth)
       +--> Education Studio bridge --> window.RuangKelasData (read-only)
```

## Batas sistem

Kelasku tidak menjanjikan agen berjalan 24 jam. Browser dapat ditutup, perangkat offline, provider dapat membatasi kuota, dan Worker tidak menjalankan pekerjaan latar panjang. Job harus disimpan sebagai langkah-langkah yang dapat dijeda dan dilanjutkan saat aplikasi dibuka kembali.

GitHub menyimpan kode dan dokumentasi saja. Data pribadi, data siswa, token, dan kunci API tidak boleh disimpan di repository publik.

## Status implementasi

Seluruh sistem Kelasku dalam dokumen ini **Dirancang**, belum diimplementasikan. Status aplikasi RuangKelas lama dijelaskan terpisah dalam `docs/ARSITEKTUR.md` dan `docs/PETA-EKOSISTEM.md`.
