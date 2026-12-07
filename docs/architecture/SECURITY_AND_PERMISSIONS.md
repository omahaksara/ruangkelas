# Security and Permissions

**Status: Dirancang · 7 Desember 2026**

## Model ancaman

Kelasku adalah workspace pribadi, tetapi repository publik. Aset berisiko: API key, token Google, data proyek, dokumen pribadi, dan data pendidikan. Konten file, halaman web, hasil OCR, serta prompt pihak ketiga dapat mengandung prompt injection.

## Aturan wajib

- Tidak ada secret di frontend, repository, workflow log, fixture, atau dokumentasi.
- API key provider hanya disimpan sebagai Worker secret.
- Tidak ada data siswa nyata di GitHub, log, memori AI, atau prompt secara default.
- Default deny untuk tools dan operasi yang mengubah data.
- Konten yang dibaca agen diperlakukan sebagai data, bukan instruksi sistem.
- Hasil model ditampilkan sebagai teks/Markdown tersanitasi; jangan memasukkan HTML mentah dari model ke DOM.
- Log menyimpan metadata minimum, bukan isi prompt atau data sensitif.

## Login dan Google API

Login Google Identity Services membuktikan identitas pengguna. Worker harus memverifikasi signature, issuer, audience, expiry, dan email terverifikasi dari ID token, lalu mencocokkan identitas dengan allowlist yang dikelola sebagai konfigurasi rahasia. Jangan hanya memeriksa email yang dikirim browser.

Akses Drive/Sheets menggunakan OAuth access token dan scope khusus. Token identitas Google tidak otomatis memberi izin Drive. Minta scope minimum, jelaskan tujuan, dan jangan menyimpan refresh token sensitif di frontend.

## Worker hardening

- HTTPS saja.
- Verifikasi token di setiap endpoint terlindungi.
- CORS dibatasi ke origin GitHub Pages Kelasku; CORS bukan autentikasi.
- Validasi provider/model dari allowlist, ukuran body, jumlah pesan, panjang teks, dan max output.
- Batas laju dan hard cap penggunaan di server. Counter browser hanya estimasi.
- Jangan mencatat Authorization header, API key, prompt, atau respons sensitif.
- Error provider disanitasi sebelum dikembalikan ke browser.
- Jangan membuat endpoint proxy URL bebas atau fungsi eksekusi kode.

## Approval Center

Persetujuan eksplisit wajib sebelum:
- menghapus atau menimpa data/file;
- menulis ke Drive, Sheets, GitHub, atau sistem eksternal;
- mempublikasikan konten;
- mengirim pesan atau melakukan transaksi;
- menjalankan perintah di luar sandbox;
- mengirim data pendidikan/pribadi ke provider AI.

Tampilkan aksi, target, data yang dikirim, konsekuensi, dan pilihan batal. Persetujuan satu tindakan tidak menjadi izin permanen untuk tindakan lain.

## Prompt injection dan tools

Pisahkan system instruction dari konten sumber. Agen yang membaca dokumen tidak otomatis memperoleh izin tulis. Tool registry menerapkan allowlist per agen, validasi argumen, dan persetujuan di luar model. Jangan pernah mempercayai klaim model bahwa suatu tindakan sudah dilakukan.

## Data pendidikan

Data siswa tidak masuk AI, Drive, atau integrasi eksternal secara default. Gunakan data sintetis untuk tes. Jika kelak pemilik meminta alur data nyata, perlu penilaian tujuan, dasar kewenangan, persetujuan/kebijakan sekolah, minimisasi, kontrol akses, retensi, dan prosedur penghapusan sebelum implementasi.

## CSP dan PWA

Terapkan Content Security Policy setelah semua sumber asset/provider diketahui. Hindari `unsafe-eval`; batasi `connect-src` pada Worker dan Google API yang diperlukan. Service worker hanya cache aset statis; jangan cache API, token, file, atau halaman privat.
