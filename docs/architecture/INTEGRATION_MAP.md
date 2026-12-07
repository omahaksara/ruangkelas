# Integration Map

**Status: Dirancang · 7 Desember 2026**  
**Catatan:** kuota, harga, dan syarat tier gratis wajib diverifikasi dari dokumentasi resmi pada tanggal implementasi. Dokumen ini tidak mengunci angka yang mudah berubah.

| Layanan | Peran | Status | Biaya/risiko |
|---|---|---|---|
| GitHub Pages | Hosting shell statis | Tersedia untuk repo | Tidak menjalankan backend atau model AI |
| GitHub Actions | CI dan tes | Workflow quality ada | Batas menit/runner; jangan anggap tanpa batas |
| Gemini API | Provider utama kandidat | Belum terhubung | Free tier memiliki batas dan kebijakan data; verifikasi terbaru |
| OpenAI API | Provider tambahan | Nonaktif | API terpisah dari langganan ChatGPT dan dapat berbayar |
| Anthropic API | Provider tambahan | Nonaktif | API dapat berbayar; nonaktif secara default |
| Cloudflare Workers | Gateway API | Belum dibuat | Free tier punya limit request/CPU; bukan server agen 24 jam |
| Cloudflare KV/DO | Counter/limit server-side bila dibutuhkan | Belum diputuskan | Tambahan state dan limit; cek kuota gratis aktual |
| Google Identity | Login pemilik | Belum dibuat | Setup OAuth/client dan verifikasi token |
| Google Drive | Backup/artefak opsional | Ditunda | Scope `drive.appdata` atau `drive.file` dipilih sesuai pola |
| Google Sheets | Rekap tabular opsional | Ditunda | API quota; bukan database job utama |
| IndexedDB | Penyimpanan lokal | Direncanakan | Browser dapat membatasi/menghapus storage; perlu ekspor |
| localStorage | Preferensi kecil | Direncanakan | Berbagi origin dengan RuangKelas; prefix mutlak |

## Aturan pemilihan layanan

1. Rp0 adalah target, bukan jaminan kuota tak terbatas.
2. Provider berbayar harus opt-in manual dan tidak boleh ada billing otomatis.
3. Jika free quota habis, job disimpan sebagai paused; jangan fallback diam-diam ke provider berbayar.
4. Hindari layanan yang meminta kartu pembayaran jika tidak wajib dan pemilik belum menyetujui.
5. Setiap keputusan provider mencatat tanggal pemeriksaan, sumber resmi, limit relevan, kebijakan data, dan strategi saat limit habis.

## Hal yang harus diverifikasi sebelum Fase 2

- Gemini API: ketersediaan free tier untuk akun/wilayah, model yang termasuk, RPM/RPD/TPM, penggunaan data pada tier gratis, dan batas output.
- Cloudflare Workers: request/day, CPU time, subrequest, ukuran payload, dan kebutuhan Durable Objects/KV untuk rate limit.
- Google OAuth: konfigurasi consent screen, publishing status, scope yang disetujui, masa berlaku access token, dan batas verifikasi aplikasi.
- GitHub Pages/Actions: batas penggunaan saat ini dan aturan repository publik.

## Data yang dilarang di GitHub

Tidak menyimpan file siswa, hasil rapor, backup browser, token, secret, OAuth credential, atau data proyek privat. GitHub adalah source code dan dokumentasi saja.
