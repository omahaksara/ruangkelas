# Panduan Penggunaan Paket Kelas 6

## 1. Isi profil satu kali
Buka `profil-sekolah.json` atau kelak menu **Kelasku → Profil Sekolah & Guru**. Lengkapi:
- identitas sekolah dan NPSN;
- alamat administratif;
- nama guru kelas, NIP/Nomor Induk, status kepegawaian;
- nama kepala sekolah dan NIP;
- tahun ajaran, rombel, kalender pendidikan, serta dokumen kurikulum satuan pendidikan.

Data tersebut menjadi sumber tunggal identitas. Jangan mengetik ulang identitas di setiap template.

## 2. Cara kerja pengisian otomatis
Saat generator dokumen diintegrasikan, sistem akan:
1. membaca profil aktif;
2. mengganti token seperti `{{teacher.name}}`, `{{principal.name}}`, dan `{{school.name}}`;
3. mempertahankan placeholder jika data belum tersedia;
4. menampilkan peringatan untuk kolom wajib yang kosong;
5. menampilkan pratinjau sebelum ekspor;
6. menghasilkan DOCX yang dapat diedit dan PDF siap cetak.

**Status saat ini:** token dan struktur data sudah disiapkan di repository. Penggantian token otomatis dan ekspor dokumen belum terpasang di antarmuka Kelasku.

## 3. Alur penyusunan
1. Verifikasi KOSP, CP resmi, kalender pendidikan, dan struktur mata pelajaran sekolah.
2. Petakan CP ke tujuan pembelajaran.
3. Susun ATP sesuai urutan dan konteks belajar.
4. Susun program tahunan dan semester berdasarkan kalender efektif.
5. Kembangkan RPM per unit/pertemuan.
6. Siapkan asesmen, rubrik, LKPD, remedial, dan pengayaan.
7. Periksa konsistensi seluruh dokumen.
8. Minta pemeriksaan dan pengesahan sesuai prosedur sekolah.

## 4. Pengamanan
- Repository ini jangan diisi daftar nama lengkap siswa, NISN, nilai individual, kondisi kesehatan, atau informasi keluarga.
- Dokumen dengan data siswa disimpan di tempat privat dan akses terbatas.
- Tanda tangan, paraf, dan stempel harus dilakukan pejabat yang berwenang; jangan dibuat atau ditempel otomatis.
