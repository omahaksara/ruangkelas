# Panduan Operasional — Kelasku Creative & Video Studio

Status: alur produksi dasar tersedia pada branch `feat/kelasku-platform-foundation`. Belum digabung ke `main` dan belum diuji langsung pada perangkat Android.

## Alur kerja yang tersedia

1. Buka Creative & Media Studio dari katalog Kelasku.
2. Isi judul, ide, target penonton, tujuan, platform, durasi, rasio, nuansa, dan CTA.
3. Tulis hook, naskah, dan penutup. Pisahkan paragraf bila ingin dijadikan adegan terpisah.
4. Tekan **Buat storyboard dari naskah**. Edit durasi, narasi, visual, teks layar, dan petunjuk audio per adegan.
5. Pilih gaya Visual Lab lalu tekan **Buat ilustrasi lokal** pada adegan. Hasil SVG disimpan sebagai aset proyek.
6. Untuk narator, salin naskah lalu buka ArboTTS Web Studio. Hasilkan dan unduh WAV. Kembali ke Asset Library dan impor WAV. ArboTTS adalah situs eksternal; modelnya berjalan di browser menurut dokumentasi pembuatnya. Kelasku belum menanamkan mesin TTS itu ke dalam halaman.
7. Impor musik, efek suara, foto, atau video ke Asset Library. Aset disimpan dalam IndexedDB pada browser/perangkat tersebut.
8. Gunakan tombol **Unduh berkas** pada aset yang diperlukan. Handoff ke Video Studio masih manual.
9. Buka Video Studio, pilih video utama, lalu pilih satu file musik latar dan satu file voice-over. Atur volume masing-masing.
10. Tambahkan overlay teks, impor SRT/VTT atau jalankan transkripsi Whisper, edit subtitle, pilih rasio, lalu ekspor WebM.

## Penyimpanan dan portabilitas

- Metadata proyek Creative Studio disimpan di localStorage browser.
- Media biner disimpan terpisah di IndexedDB. Batas impor aplikasi 250 MB per file; kuota nyata ditentukan browser/perangkat.
- Ekspor JSON proyek tidak menyertakan file media. Pindah perangkat memerlukan impor ulang berkas media.
- Video Studio juga meminta pemilihan ulang sumber video/audio saat proyek dibuka kembali.

## Fitur dan batasan saat ini

| Kemampuan | Status |
|---|---|
| Creative brief, script, storyboard | Tersedia lokal |
| Ilustrasi SVG template | Tersedia offline, bukan AI image generation |
| Asset Library image/audio/video | Tersedia lokal |
| TTS ArboTTS | Handoff ke situs eksternal; WAV diimpor manual |
| Musik + voice-over pada Video Studio | Dua track audio dari Asset Library atau unggahan lokal; volume terpisah dan sinkron ke video |
| Subtitle SRT/VTT dan Whisper | Tersedia; Whisper mengunduh model pada pemakaian pertama |
| Overlay dan timeline grafis/subtitle | Tersedia |
| Ekspor video | WebM melalui MediaRecorder; proses berjalan real-time |
| Ekspor MP4 | Belum tersedia |
| Handoff audio Creative → Video Studio | Langsung melalui IndexedDB proyek aktif; gambar/video belum menjadi layer timeline |
| Agen produksi otonom di latar belakang | Belum tersedia |
| Pengujian Android nyata | Belum dilakukan |

## Pemeriksaan sebelum rilis

- Jalankan GitHub Actions untuk sintaks semua modul Kelasku dan kontrak Creative Studio.
- Uji impor berkas gambar/audio/video, penyimpanan IndexedDB, reload, hapus, dan ekspor/impor proyek.
- Uji TTS ArboTTS dan pelafalan bahasa Indonesia pada perangkat sasaran.
- Uji musik/voice-over sinkron pada preview dan WebM, termasuk seek, pause, resume, dan durasi berbeda.
- Uji ekspor WebM pada Chrome Android dan desktop; catat ukuran berkas, memori, dan batas durasi.
- Jangan tandai siap produksi sebelum semua uji perangkat lulus.

## Kebijakan biaya dan hak pakai

- Tidak ada API berbayar atau fallback berbayar otomatis.
- TTS pihak ketiga harus diperiksa ulang lisensi model dan kebijakan situsnya.
- Musik dan aset impor harus milik sendiri, domain publik, atau memiliki lisensi yang sesuai.
- Voice cloning dinonaktifkan sebagai alur bawaan; hanya gunakan suara sendiri atau suara dengan izin eksplisit.
