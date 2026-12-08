# RuangKelas

Workspace pendidikan pribadi untuk guru, dengan fondasi yang disiapkan agar kelak dapat dikembangkan menjadi platform sekolah dan produk digital.

## Status
Prototipe front-end tahap 1. Belum memiliki login, backend, database bersama, atau sinkronisasi lintas perangkat.

## Fitur prototipe
- Dashboard responsif
- Perangkat ajar, penilaian, dan pusat materi
- Agenda serta catatan kelas berbasis data contoh
- Pengolahan nilai per siswa aktif dan mata pelajaran; nilai tersimpan per siswa dan dapat diekspor ke CSV
- Pengaturan profil dan pilihan kurikulum
- Pencarian, filter, tema gelap, tambah/hapus item
- Penyimpanan lokal di browser (localStorage)

## Jalankan
Buka `index.html` di browser modern, atau aktifkan GitHub Pages menggunakan langkah berikut.

## Publikasi GitHub Pages
1. Buka **Settings → Pages** pada repositori.
2. Pada **Build and deployment**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/(root)`, lalu simpan.
4. Tunggu deployment selesai. URL biasanya berbentuk `https://omahaksara.github.io/ruangkelas/`.

## Struktur
```text
ruangkelas/
├── index.html
├── README.md
└── assets/
    ├── app.js
    └── styles.css
```

## Catatan keamanan
- Jangan masukkan data pribadi siswa atau data sensitif ke versi demo publik.
- `localStorage` hanya tersimpan pada browser/perangkat saat ini dan bukan database bersama.
- Jangan simpan kata sandi, token, atau kunci API di kode front-end.
- Login multi-pengguna memerlukan backend/database, autentikasi, otorisasi per peran, validasi input, dan aturan privasi.

## Arah pengembangan
1. Audit dan uji alur front-end pada desktop dan ponsel.
2. Lengkapi editor dokumen dan ekspor.
3. Rancang konfigurasi kurikulum yang fleksibel.
4. Tambahkan backend dan autentikasi setelah kebutuhan multi-pengguna ditetapkan.
5. Siapkan mode sekolah dan lisensi produk setelah keamanan diuji.


## Administrasi guru kelas VI
- Daftar siswa dapat ditambahkan per kelas, nama/NIS/kelas dapat diedit, dan siswa yang keluar dapat diarsipkan atau dihapus permanen.
- Impor siswa mendukung CSV dengan pemisah koma, titik koma, atau tab; data ditinjau terlebih dahulu dan baris duplikat/tidak valid dilewati.
- Kenaikan kelas otomatis: kelas I–V naik satu tingkat, kelas VI masuk arsip/lulus, dan kelas I siap diisi siswa baru.
- Identitas kepala sekolah dapat diedit untuk kop laporan.
- Absensi per tanggal dengan status Hadir, Izin, Sakit, Alpa, atau Belum diisi.
- Rekap ringkas, ekspor CSV, dan cetak laporan absensi.
- Identitas sekolah/wali kelas serta checklist persiapan supervisi.
- Seluruh data administrasi kelas disimpan lokal di browser; belum ada sinkronisasi atau database sekolah.
- Untuk data nyata, gunakan perangkat pribadi yang aman dan ikuti kebijakan perlindungan data sekolah.

## Modul pelanggaran dan pembinaan
- Catatan kejadian berbasis siswa aktif, refleksi, kesepakatan pembinaan, jadwal evaluasi, status tindak lanjut, pencarian, edit/hapus, ekspor CSV, dan cetak.
- Tidak ada poin atau hukuman otomatis; kategori adalah label pencatatan yang dapat disesuaikan.
- Catatan ini masih disimpan di browser/perangkat yang sama.

## Rencana sinkronisasi cloud (belum aktif)
- GitHub Pages menyajikan front-end statis; autentikasi dan database harus disediakan layanan backend.
- Rekomendasi awal: Firebase Authentication + Cloud Firestore dengan akses per sekolah/tenant, peran pengguna, dan prinsip akses minimum.
- Sebelum memakai data siswa nyata, pengelola perlu membuat proyek Firebase, mengaktifkan metode login, merancang struktur sekolah, menerapkan dan menguji Security Rules, serta menyiapkan cadangan dan prosedur penghapusan data.
- Jangan menaruh service-account key, token admin, atau rahasia backend di front-end/repository.
- Sinkronisasi cloud belum aktif sampai konfigurasi proyek, aturan keamanan, login, migrasi, dan pengujian lintas akun selesai.


## Fondasi pengembangan jangka panjang
- Studio AI Guru saat ini menyusun prompt secara lokal untuk disalin ke layanan AI; integrasi Gemini API belum aktif.
- Peta jalan dan arsitektur target: [docs/ROADMAP.md](docs/ROADMAP.md) dan [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).
- Login, database cloud, sinkronisasi, AI server-side, PDF lanjutan, dan monetisasi adalah tahap berikutnya dan belum dinyatakan aktif.


## CP & TP Kurikulum Merdeka — Kelas VI / Fase C
- Halaman **CP & TP** memuat ringkasan CP acuan fase dan elemen per mata pelajaran, lalu menampilkan bab, tujuan pembelajaran dari materi yang digunakan, dan materi pokok.
- Data awal mencakup Bahasa Indonesia, Matematika, Pendidikan Pancasila (label alternatif materi: PPKn), dan Seni Rupa.
- Bab, tujuan, dan materi pokok mengikuti data yang diberikan pengguna. Rumusan tersebut tidak otomatis diklaim sebagai TP resmi pemerintah; guru perlu memeriksa dan menyelaraskannya dengan ATP/KOSP sekolah.
- Ringkasan CP merujuk Kepka BSKAP Nomor 046/H/KR/2025. Ringkasan di aplikasi merupakan bantuan kerja, bukan pengganti dokumen resmi. Tiap mapel memiliki tautan rujukan resmi CP/Inspirasi ATP: [portal resmi CP & ATP](https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/).
- Tujuan dapat disalin dan dikirim sebagai konteks awal ke Studio AI Guru. Studio AI masih membuat prompt lokal; koneksi Gemini API belum aktif.
- Pemetaan TP ke elemen CP dapat disimpan per browser, serta tersedia tambah/hapus TP lokal, ekspor CSV, cadangan JSON, pemulihan JSON, dan cetak/PDF browser. Data lokal tidak otomatis sinkron ke perangkat lain.
- Dataset berada di `assets/kurikulum-kelas6.js`; antarmuka berada di `index.html`, `assets/app.js`, dan `assets/styles.css`.


## Studio AI Guru — pembuat prompt tanpa API
- Studio AI hanya menyusun prompt di browser; tidak memanggil API, tidak membutuhkan API key, dan tidak menghasilkan jawaban AI di dalam RuangKelas.
- Guru dapat mengambil konteks TP dari dataset CP & TP Kelas VI yang tersedia agar mata pelajaran, bab, dan tujuan lebih selaras.
- Prompt menyertakan identitas workspace yang tersedia, placeholder untuk data yang kosong, aturan agar AI tidak mengarang identitas/regulasi, serta pemeriksaan konsistensi topik, tujuan, kegiatan, dan asesmen.
- Konteks lokal sekolah dapat diisi secara manual tanpa data pribadi siswa. Guru tetap wajib memeriksa CP/TP terhadap dokumen resmi dan ATP/KOSP sekolah.
- Tombol ChatGPT dan Gemini hanya membuka layanan terkait; guru menyalin prompt secara terpisah. Tidak ada integrasi API yang diaktifkan.


## Ekosistem kerja guru terpadu
RuangKelas dirancang sebagai satu alur kerja: CP/TP → perangkat ajar (RPP/Modul Ajar, ATP, Prota/Promes) → LKPD/bahan/media → jurnal mengajar → asesmen/bank soal/rubrik → bukti nilai → pengolahan nilai → E-Rapor → arsip dan laporan.
- E-Rapor sudah memiliki halaman mandiri tahap awal dan membaca master siswa, periode, absensi, serta rekaman nilai lokal; kelengkapan rapor final masih dikembangkan.
- Rapor final harus disimpan sebagai snapshot per siswa/per semester; perubahan kelas atau nilai berikutnya tidak boleh mengubah arsip yang sudah disahkan.
- Pusat kesiapan dokumen guru akan menampilkan kelengkapan, periode, sumber data, dan status verifikasi agar dokumen yang diminta sewaktu-waktu mudah ditemukan.
- AI hanya membantu menyusun draf. Guru memeriksa sumber, isi, nilai, dan mengesahkan dokumen.
- Rancangan data dan aturan integrasi: [docs/PETA-EKOSISTEM.md](docs/PETA-EKOSISTEM.md).
- E-Rapor tahap awal sudah tersedia: draf per siswa, catatan wali kelas, snapshot terkunci, cetak daftar kelas, dan impor nilai CSV dengan pemetaan/pratinjau. Ini belum merupakan rapor final lengkap.
- Impor XLSX langsung, bobot asesmen fleksibel, deskripsi capaian berbasis bukti CP/TP, revisi snapshot/audit trail, ekstrakurikuler/prestasi, dan cetak individual final belum tersedia.
- Pusat Data Terpadu membaca sumber data lokal yang sama; ini bukan sinkronisasi cloud atau lintas perangkat.
- Semua modul tetap dipertahankan dalam arah produk workspace pribadi guru yang siap dikembangkan menjadi platform sekolah. Detail status dan kontrak data: [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).


## Fondasi Omah Aksara AI Runtime
- Modul runtime provider-neutral dan orchestrator awal tersedia di `runtime/`; default-nya handoff prompt manual, bukan pemanggilan AI otomatis.
- Adapter Ollama lokal bersifat opt-in dan dibatasi ke localhost; lihat [docs/AI_RUNTIME.md](docs/AI_RUNTIME.md).
- Pengujian Node.js tersedia di `tests/ai-runtime.test.mjs`. Runtime belum menjadi worker cloud, belum memiliki antrean persisten, dan belum menjalankan tools atau agen di latar belakang.
