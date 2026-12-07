# Kelasku — Personal Workspace

**Status: Fondasi lokal awal · PR #12 masih draft dan belum digabung**

Kelasku adalah shell workspace pribadi yang terpisah dari aplikasi RuangKelas di root repository.

## Yang tersedia pada fase ini

- Command Center lokal untuk menyimpan instruksi sebagai pekerjaan.
- Pembuatan dan pemilihan proyek, termasuk tautan repository GitHub (tautan saja, belum ada akses API).
- Project Memory: catatan, keputusan, dan referensi yang terikat pada proyek aktif; catatan dapat diubah atau dihapus.
- Approval Center lokal: catat permintaan aksi, uraian dampak, lalu setujui/tolak/batalkan dengan keputusan pemilik; tidak mengeksekusi aksi eksternal.\n- Activity Timeline: jejak proyek untuk pembuatan/pemilihan proyek, pekerjaan, memory, artefak, dan aktivitas backup.
- Artifact Library: ringkasan teks, hasil kerja, dan tautan sumber per proyek.
- Penyimpanan IndexedDB dengan database `kelasku-workspace`.
- Ekspor dan pemulihan cadangan JSON skema v3 dengan validasi dan backup sebelum restore; file backup v1 tetap diterima.
- PWA shell dan cache aset statis.
- Tampilan responsif untuk HP dan desktop.

- Kontrak AI Runtime lokal: template planner, provider adapter interface, batas jumlah langkah/panggilan, pembatalan, dan approval gate untuk tool. Hanya diuji dengan mock; belum memanggil provider sungguhan.\n\n- Panel koneksi AI: simpan URL Worker dan Google Client ID lokal, login Google Identity Services, uji gateway, dan kirim instruksi melalui AI Runtime. ID token hanya di memori tab; tidak masuk backup/localStorage. Job AI melewati status queued → planning → running → succeeded/failed dan hasil tersimpan di riwayat pekerjaan. Fitur ini belum bisa dipakai sebelum Worker dideploy dan OAuth/Secret dikonfigurasi.

## Yang belum tersedia

- Belum ada panggilan Gemini/GPT/Claude. AI Runtime belum terhubung ke Worker dan template planner bukan planner AI.
- Worker masih scaffold belum dideploy; belum ada login UI, sinkronisasi Drive/Sheets, queue consumer, orkestrator multi-agent, atau otomasi.
- Pekerjaan yang disimpan belum dieksekusi oleh AI.
- Memory/artefak belum mendukung unggah lampiran, sinkronisasi cloud, pencarian semantik, atau retrieval ke AI.
- Timeline adalah riwayat lokal, dibatasi 30 entri terbaru pada tampilan; belum ada audit log tahan manipulasi.\n- Approval Center hanya mencatat keputusan lokal; belum ada AI yang mengajukan atau menjalankan permintaan, dan belum ada autentikasi akun pemilik.

## Privasi dan isolasi

Kelasku tidak membaca atau menulis key `ruangkelas-*`. Pengaturan kecil menggunakan `kelasku-settings-v1`; data proyek/pekerjaan/log/memory/artefak menggunakan IndexedDB `kelasku-workspace` versi 3. Catatan dan artefak ditampilkan berdasarkan proyek aktif; belum ada retrieval lintas proyek. Service worker hanya untuk shell statis dan tidak menyimpan respons API atau data pribadi.

## Menjalankan

Buka URL GitHub Pages pada path `/kelasku/`. Karena ES modules dan IndexedDB memerlukan origin yang aman, jangan menguji dengan membuka file HTML langsung melalui `file://`.

## Backup

Gunakan tombol **Ekspor cadangan** secara berkala. Pulihkan hanya file JSON yang berasal dari Kelasku dan pastikan isi preview konfirmasi benar. Backup berisi proyek, instruksi, aktivitas, memory, dan artefak workspace; simpan di tempat privat. Backup versi 1 yang lebih lama tetap dapat dipulihkan; dua store baru akan kosong jika tidak ada dalam file lama.

## Status pengujian

CI sintaks, static shell/core contracts, dan wiring lulus pada commit `bce6976` (Kelasku run `47811177677`, RuangKelas run `47811177657`). Browser HP/desktop, migrasi IndexedDB nyata, PWA/offline runtime, dan alur ekspor/pulihkan belum diuji manual. PR #12 masih draft; perubahan belum masuk `main`.


## Organisasi AI dan Skill

- Katalog struktur organisasi: pemilik sebagai otoritas tertinggi, CEO koordinator, pimpinan divisi, sekretaris arsip, dan auditor internal.
- Katalog tujuh skill deklaratif dengan allowlist tool dan batas input/output/waktu.
- Semua agen masih berstatus `catalog_only`; belum ada multi-agent aktif, delegasi, worker persisten, atau pekerjaan otomatis.
- Agen tidak dapat menyetujui tindakan sendiri atau memberi izin. Tindakan sensitif tetap menjadi keputusan pemilik.
- Skill hanya metadata, tidak memuat kode eksekusi, token, secret, atau endpoint eksternal.


## Organisasi dan penugasan lokal

Kelasku menampilkan ruang kendali organisasi AI, daftar agen/divisi, dan metrik pekerjaan. Setiap pekerjaan baru memperoleh assignment (PIC spesialis + auditor) dan run lokal dengan tiga langkah: koordinasi CEO, produksi spesialis, pemeriksaan auditor. Status run dan langkah disimpan sebagai bagian dari record pekerjaan di IndexedDB. Ini belum menjalankan delegasi otonom, antrean server, atau worker latar belakang.

Tampilan baru memakai tema gelap biru-hijau dengan panel organisasi responsif untuk layar ponsel. Service worker shell cache v7 mencakup modul orchestration.
