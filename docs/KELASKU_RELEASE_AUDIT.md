# Kelasku Release Audit

Tanggal audit: 8 Desember 2026  
Target: `https://omahaksara.github.io/ruangkelas/kelasku/`  
Cakupan: pemeriksaan source/configuration setelah publikasi Pages.

## Hasil yang terverifikasi

- Workflow GitHub Pages run [47971259553](https://github.com/omahaksara/ruangkelas/actions/runs/47971259553) berstatus `completed` dengan kesimpulan `success`.
- Job `build` dan `deploy` sama-sama sukses.
- Workflow memeriksa keberadaan `kelasku/index.html`, menyalin hanya isi folder `kelasku/` ke `_site/kelasku/`, lalu mengunggah dan mendeploy artefak Pages.
- HTML utama memuat stylesheet dan entrypoint module relatif terhadap folder Kelasku.
- Halaman Creative Studio dan Video Studio memiliki entrypoint serta stylesheet lokal masing-masing.
- Service worker dibatasi pada daftar aset shell statis same-origin; ia tidak meng-cache request POST atau database IndexedDB.
- IndexedDB workspace dan Asset Library dipisahkan.
- Source secara eksplisit menandai koneksi AI, eksekusi agen latar belakang, dan beberapa engine sebagai belum tersedia.

## Perbaikan source pada audit ini

1. Memperbarui `kelasku/README.md` yang sebelumnya masih menyatakan PR #12 draft/belum digabung dan memakai informasi versi penyimpanan/cache lama.
2. Menghapus dua urutan karakter literal `\\n` yang tersisip di antara section Creative Studio dan membuat teks mentah tampil pada halaman.
3. Menaikkan nama cache service worker dari `kelasku-shell-v23` ke `kelasku-shell-v24` agar perangkat yang sudah memasang versi lama mengambil shell yang diperbarui.

## Belum dapat diklaim lulus

| Area | Status |
|---|---|
| Build dan deploy Pages | Lulus menurut GitHub Actions |
| Source/link relatif dan entrypoint utama | Diperiksa statis |
| Render nyata di Chrome Android/Desktop | Belum diuji |
| Tombol, formulir, navigasi, dan IndexedDB pada browser | Belum diuji end-to-end |
| Backup dan restore pada data nyata | Belum diuji end-to-end |
| PWA install dan offline cache | Belum diuji pada perangkat |
| Ekspor video WebM dan sinkronisasi audio | Belum diuji pada perangkat |
| Whisper/transkripsi | Eksperimental; belum diuji |
| Login Google dan Worker AI | Belum aktif/terkonfigurasi |
| Agen otonom/background worker | Belum tersedia |

## Batas penggunaan aman

- Data tersimpan di browser/perangkat, bukan otomatis cloud. Pengguna harus membuat dan menyimpan backup secara privat.
- File media Asset Library berada di database terpisah; ekspor JSON proyek tidak membundel blob media.
- Jangan mengisi workspace dengan data siswa, nilai, data klien, kredensial, atau informasi sensitif.
- Keberhasilan deploy tidak sama dengan keberhasilan seluruh fitur aplikasi. Pengujian interaksi harus dilakukan di browser target.

## Langkah verifikasi manual yang tersisa

1. Buka URL Pages pada Chrome Android dan pastikan halaman utama serta CSS tampil.
2. Buat satu proyek dan satu pekerjaan, refresh tab, lalu pastikan data tetap ada.
3. Ekspor backup, buat perubahan kecil, lalu pulihkan backup dan periksa hasilnya.
4. Buka Creative Studio, simpan brief, buat storyboard, impor satu aset kecil, lalu ekspor JSON.
5. Buka Video Studio, impor video pendek milik sendiri, tambahkan subtitle/overlay, lalu uji ekspor WebM dan audio.
6. Uji PWA/offline hanya setelah semua file shell berhasil dimuat sekali saat online.

Tidak ada langkah dalam audit source ini yang mengaktifkan AI eksternal, membuat koneksi OAuth, mengirim data workspace ke server, atau mengubah data aplikasi RuangKelas di root repository.
