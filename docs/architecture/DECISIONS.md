# Architecture Decisions

**Status: Dirancang · 7 Desember 2026**

| ID | Keputusan | Alasan | Status |
|---|---|---|---|
| D-01 | Shell Kelasku baru di `/kelasku/`; file root lama tidak dipindah | Isolasi dan risiko regresi rendah | Diterima untuk desain |
| D-02 | ES modules tanpa build pada MVP; PWA | Konsisten dengan aplikasi saat ini | Diterima untuk desain |
| D-03 | Mode pribadi memakai IndexedDB + backup Drive/Sheets opsional; Firebase multi-sekolah ditunda | Prioritas pribadi dan target Rp0 | Diterima untuk desain; bukan penghapusan rencana lama |
| D-04 | Orkestrator berjalan di browser; Worker sebagai gateway stateless request-response | Tidak butuh proses server selalu hidup | Diterima dengan catatan counter lintas perangkat butuh state server |
| D-05 | Cloudflare Worker kandidat gateway | Cocok untuk API ringan; limit harus diverifikasi | Diusulkan |
| D-06 | Provider adapter tunggal; Gemini kandidat default; GPT/Claude opt-in | Menghindari vendor lock-in dan biaya tak sengaja | Diterima untuk desain |
| D-07 | Agen berupa konfigurasi; mulai 4 peran | Mengurangi kompleksitas dan jumlah panggilan | Diterima untuk desain |
| D-08 | Data siswa tidak dikirim ke AI secara default | Privasi dan minimisasi data | Wajib |
| D-09 | Education Studio memakai `window.RuangKelasData` baca-saja | Menjaga kontrak lama | Diterima untuk desain |
| D-10 | Google Identity untuk login; OAuth Google API terpisah | ID token bukan akses Drive | Diterima untuk desain |
| D-11 | Semua key lama `ruangkelas-*` tidak disentuh; Kelasku memakai prefix sendiri | localStorage berbagi origin | Wajib |
| D-12 | Ekspor/pulihkan JSON sebelum sinkronisasi | Pemulihan tidak tergantung cloud | Wajib |
| D-13 | Hard quota lintas perangkat memerlukan counter server-side | Browser counter bisa dihapus/dimanipulasi | Perlu keputusan teknis Fase 2 |
| D-14 | Data identitas bawaan pada source publik ditinjau terpisah | Source repository dapat dibaca publik | Perlu tinjauan pemilik |

## Keputusan yang sengaja ditunda

- Firebase, multi-sekolah, akun guru lain, dan tenant isolation.
- Integrasi sinkronisasi otomatis Drive/Sheets.
- Provider GPT/Claude API dan billing.
- Agen yang berjalan terjadwal/24 jam.
- Rendering video cloud dan komputasi berat.
- Migrasi Education Studio ke struktur folder baru.
- Pengiriman atau sinkronisasi data siswa nyata.

## Prinsip perubahan keputusan

Setiap keputusan baru mencantumkan konteks, opsi, alasan, dampak biaya/keamanan, dan cara membatalkannya. Jangan mengubah status menjadi implemented/working tanpa implementasi dan bukti tes.
