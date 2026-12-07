# Kelasku — Personal Workspace

**Status: Sebagian · Fase 1 (shell lokal awal)**

Kelasku adalah shell workspace pribadi yang terpisah dari aplikasi RuangKelas di root repository.

## Yang tersedia pada fase ini

- Command Center lokal untuk menyimpan instruksi sebagai pekerjaan.
- Pembuatan dan pemilihan proyek.
- Penyimpanan IndexedDB dengan database `kelasku-workspace`.
- Ekspor dan pemulihan cadangan JSON dengan validasi dasar dan backup sebelum restore.
- PWA shell dan cache aset statis.
- Tampilan responsif untuk HP dan desktop.

## Yang belum tersedia

- Belum ada panggilan Gemini/GPT/Claude.
- Belum ada login, Worker, sinkronisasi Drive/Sheets, orkestrator AI, multi-agent, atau otomasi.
- Pekerjaan yang disimpan belum dieksekusi oleh AI.

## Privasi dan isolasi

Kelasku tidak membaca atau menulis key `ruangkelas-*`. Pengaturan kecil menggunakan `kelasku-settings-v1`; data proyek/pekerjaan/log menggunakan IndexedDB tersendiri. Service worker hanya untuk shell statis dan tidak menyimpan respons API atau data pribadi.

## Menjalankan

Buka URL GitHub Pages pada path `/kelasku/`. Karena ES modules dan IndexedDB memerlukan origin yang aman, jangan menguji dengan membuka file HTML langsung melalui `file://`.

## Backup

Gunakan tombol **Ekspor cadangan** secara berkala. Pulihkan hanya file JSON yang berasal dari Kelasku dan pastikan isi preview konfirmasi benar. Backup berisi instruksi dan artefak workspace; simpan di tempat privat.

## Status pengujian

Implementasi awal. Harus melewati pemeriksaan sintaks, smoke test browser, uji PWA/offline, uji ekspor/pulihkan, dan pemeriksaan regresi RuangKelas sebelum dinyatakan berjalan.
