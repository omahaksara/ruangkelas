# Kelasku — Personal Workspace

**Status: sudah dipublikasikan melalui GitHub Pages · fondasi lokal, belum menjadi runtime AI otonom.**

Kelasku adalah workspace pribadi yang berada di folder `kelasku/` pada repository RuangKelas. Halaman ini dipublikasikan terpisah pada:

- https://omahaksara.github.io/ruangkelas/kelasku/

## Fitur yang tersedia di browser

- **Command Center:** membuat pekerjaan lokal, menyimpan antrean dan hasil kerja manual.
- **Workspace proyek:** membuat, memilih, dan mengelompokkan pekerjaan berdasarkan proyek.
- **Project Memory & Artifact Library:** menyimpan catatan, keputusan, referensi, ringkasan, dan tautan per proyek.
- **Approval Center:** mencatat permintaan dan keputusan pemilik; persetujuan lokal belum menjalankan tindakan eksternal.
- **Activity Timeline:** menampilkan jejak aktivitas lokal.
- **Feature Center:** mengaktifkan atau menonaktifkan fitur yang memang tersedia; fitur tanpa engine/model tetap terkunci.
- **Creative Studio:** brief, naskah, storyboard, ilustrasi SVG berbasis template, dan Asset Library lokal.
- **Video Studio:** preview video, overlay, subtitle SRT/VTT, timeline, mixer musik/narasi, dan ekspor WebM berbasis browser.
- **Agent Commons:** katalog agen, pesan dan antrean lokal, serta ekspor payload GitHub manual.
- **Backup:** ekspor dan pemulihan data workspace JSON.

## Penyimpanan dan privasi

- Data workspace utama disimpan pada IndexedDB `kelasku-workspace` versi 4.
- Aset gambar/audio/video disimpan terpisah pada IndexedDB `kelasku-creative-assets`.
- Pengaturan fitur dan konfigurasi lokal menggunakan localStorage. Token Google, jika kelak login berhasil, hanya ditahan di memori tab sesuai implementasi klien.
- Data browser tidak otomatis tersinkron ke perangkat lain. Ekspor cadangan secara berkala dan simpan file backup di lokasi privat.
- Jangan memasukkan data siswa, nilai, informasi sensitif, data klien, password, token, atau API key ke prompt, backup publik, maupun repository publik.
- Service worker hanya meng-cache shell statis Kelasku; bukan database, backup, atau respons API.

## Koneksi AI dan batasan saat ini

Panel koneksi AI adalah kerangka integrasi. Sebelum Worker yang kompatibel benar-benar dideploy dan OAuth/secret dikonfigurasi, tombol koneksi AI tidak dapat menjalankan model.

Saat ini:
- Belum ada provider AI yang dapat dianggap aktif atau siap produksi.
- Belum ada queue consumer atau worker persisten.
- Agen masih berupa katalog/peran dan alur lokal; tidak berkomunikasi atau bekerja mandiri di latar belakang.
- Mode Otomatis hanya menyimpan preferensi; tidak mengaktifkan eksekusi otomatis.
- Tautan repository proyek belum memberikan akses baca/tulis GitHub.
- Asset Library menyimpan file lokal, tetapi JSON proyek hanya menyertakan metadata/referensi; file media harus dicadangkan terpisah.
- Video Studio mengekspor WebM melalui kemampuan browser. MP4 belum tersedia. Transkripsi Whisper bersifat eksperimental dan memerlukan unduhan model serta perangkat yang memadai.
- ArboTTS dibuka sebagai layanan pihak ketiga; bukan mesin TTS yang tertanam di Kelasku.

## Menjalankan dan memasang

Buka URL Pages di atas melalui browser modern. Gunakan HTTPS; jangan membuka HTML melalui `file://`, karena ES Modules, IndexedDB, dan service worker memerlukan origin yang sesuai. PWA/offline dan pemasangan aplikasi tetap perlu diuji langsung pada perangkat target.

## Status pengujian

Workflow publikasi GitHub Pages berhasil pada run [#47971259553](https://github.com/omahaksara/ruangkelas/actions/runs/47971259553). Keberhasilan deploy membuktikan build artefak dan langkah deploy selesai, bukan membuktikan semua interaksi UI bekerja.

Audit sumber dilakukan untuk memeriksa struktur halaman, tautan aset statis, batasan integrasi, penyimpanan, dan klaim fitur. Browser HP/desktop, migrasi IndexedDB nyata, instalasi PWA/offline, ekspor/pulihkan, render video, mixer audio, serta alur login AI masih memerlukan uji manual pada perangkat dan layanan yang sesungguhnya.


## Paket Administrasi Guru Kelas 6 · 2026/2027

Dokumen awal perangkat ajar dan administrasi Kelas 6 Fase C tersedia di:

- [Buka paket Kelas 6](./dokumen/2026-2027/kelas-6/)
- [Profil Sekolah & Guru (JSON)](./dokumen/2026-2027/kelas-6/profil-sekolah.json)
- [Peta dokumen](./dokumen/2026-2027/kelas-6/peta-dokumen.json)

Profil memuat identitas sekolah, guru kelas, kepala sekolah, tahun ajaran, dan pengaturan dokumen. Identitas kosong sengaja tidak diisi dengan tebakan. **Catatan integrasi:** paket dan skema profil sudah tersimpan di GitHub; menu profil, penggantian token otomatis, sinkronisasi, serta ekspor DOCX/PDF belum terhubung ke antarmuka Kelasku.


## Generator Administrasi Kelas VI

Aplikasi mandiri tersedia di `admin-kelas6.html` dan ditautkan dari halaman utama Kelasku.

- Profil sekolah/guru/kepala sekolah disimpan pada browser melalui localStorage.
- Identitas profil otomatis mengisi token pada template dokumen.
- Template awal: RPM, Prota, Promes, jurnal mengajar, asesmen/KKTP, LKPD, administrasi wali kelas, dan pemetaan CP–TP–ATP.
- Editor isi dokumen, pratinjau, unduh `.docx`, serta cetak melalui dialog browser untuk menyimpan sebagai PDF.
- Generator Word memakai JSZip dari CDN; unduh DOCX memerlukan koneksi untuk memuat library tersebut.
- PDF dibuat melalui fitur cetak browser (pilih “Save as PDF”/“Simpan sebagai PDF”).
- Profil hanya tersimpan pada browser/perangkat tersebut; tidak tersinkron otomatis ke GitHub atau perangkat lain.
- Template adalah kerangka kerja yang harus disesuaikan dengan KOSP, CP resmi, kalender pendidikan daerah, dan kebijakan sekolah. Nama/NIP yang belum diisi tidak dikarang. Tanda tangan/stempel tetap manual.
- Jangan menyimpan data pribadi peserta didik di repository publik.

Status: generator awal sudah ditambahkan ke source Kelasku. Keberhasilan deployment GitHub Pages dan pengujian lintas perangkat perlu dikonfirmasi setelah workflow publikasi selesai.
