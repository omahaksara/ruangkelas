# Paket Administrasi Kelas 6 SD — Tahun Ajaran 2026/2027

Status: **kerangka kerja awal, perlu verifikasi sekolah dan guru sebelum digunakan resmi.**

Folder ini menjadi sumber dokumen Kelas 6 Fase C. Identitas sekolah/guru diatur satu kali melalui `profil-sekolah.json`; template dokumen memakai token `{{...}}` agar aplikasi dapat mengisi identitas secara konsisten.

## Isi paket
- `profil-sekolah.json`: data induk sekolah, guru kelas, kepala sekolah, tahun ajaran, dan pengaturan tanda tangan.
- `peta-dokumen.json`: katalog dokumen dan status kelengkapan.
- `01-panduan-penggunaan.md`: alur pengisian dan aturan validasi.
- `02-peta-kurikulum.md`: peta mata pelajaran dan prinsip penyusunan CP–TP–ATP.
- `03-template-rpm.md`: format Rencana Pembelajaran Mendalam.
- `04-template-asesmen.md`: rancangan asesmen diagnostik, formatif, sumatif, rubrik, dan tindak lanjut.
- `05-template-administrasi.md`: jurnal, presensi, rekap, program tahunan/semester, dan administrasi wali kelas.
- `06-checklist-validasi.md`: pemeriksaan sebelum dokumen dicetak/disahkan.

## Prinsip penting
1. Identitas yang belum diisi tetap berupa placeholder; jangan mengarang nama, NIP, nomor sekolah, atau tanda tangan.
2. CP harus merujuk dokumen resmi yang berlaku untuk fase dan mata pelajaran. TP, ATP, RPM, asesmen, dan LKPD diturunkan dari CP serta konteks satuan pendidikan.
3. Struktur pembelajaran mendalam menggunakan prinsip berkesadaran, bermakna, dan menggembirakan serta pengalaman belajar memahami, mengaplikasi, dan merefleksi. Sesuaikan dengan kebijakan resmi terbaru.
4. Dokumen ini bukan pengganti verifikasi kepala sekolah, rapat guru, KOSP, kalender pendidikan daerah, dan keputusan satuan pendidikan.
5. Jangan memasukkan NIK, data kesehatan, alamat rumah, nomor pribadi, atau data sensitif peserta didik ke repository publik.

## Profil default
Nama sekolah awal diatur sebagai **SD Inpres 2 Tinambola** berdasarkan konteks kerja yang pernah digunakan. Pastikan benar sebelum dokumen resmi dibuat. Nama guru, kepala sekolah, NIP, NPSN, alamat lengkap, dan data lain sengaja dikosongkan untuk diisi melalui pengaturan.

## Integrasi Kelasku
Aplikasi Kelasku saat ini menyimpan workspace di IndexedDB browser dan belum otomatis membaca folder GitHub ini. Folder ini sudah disiapkan sebagai sumber dokumen/version control; integrasi UI, sinkronisasi, pengisian token, serta ekspor DOCX/PDF merupakan tahap pengembangan berikutnya. Jangan menganggap perubahan profil di repository otomatis tersinkron ke browser sebelum integrasi tersebut selesai.
