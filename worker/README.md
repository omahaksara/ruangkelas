# Kelasku AI Worker — Cloudflare Workers AI (Free-first)

**Bridge AI Omahaksara telah ditambahkan pada source; deployment dan pengisian secret masih harus dilakukan pemilik.** Tidak ada API key provider yang diperlukan. Nilai OAuth dan email pemilik masih placeholder.

## Provider dan kuota

- Provider: Cloudflare Workers AI melalui binding `env.AI`.
- Model awal: `@cf/zai-org/glm-4.7-flash` (multibahasa, 131k context, ditandai Zero Data Retention pada katalog model Cloudflare).
- Workers AI Free menyediakan alokasi 10.000 Neurons per hari per akun. Alokasi dibagi untuk penggunaan Workers AI lain dalam akun yang sama; bukan jatah khusus Kelasku. Ketika habis, permintaan harus gagal/menunggu reset. Tidak ada fallback berbayar.
- Beberapa model lain membutuhkan Workers Paid. Jangan memilih model yang meminta upgrade.
- Workers Free juga membatasi Worker ke 100.000 request/hari dan 10 ms CPU per request.
- Periksa alokasi, model, dan ketentuan terbaru di dashboard sebelum produksi.

## Endpoint

- GET `/healthz` — pemeriksaan hidup tanpa autentikasi.
- GET `/v1/quota` — login pemilik; menginformasikan alokasi harian, bukan meter pemakaian aktual.
- POST `/v1/ai/generate` — kontrak provider-neutral Kelasku; menerima requestId, task, messages user/assistant, maxOutputTokens, providerPolicy.
- POST `/v1/ai/generate` juga menerima task `education-module` untuk menyusun draf modul ajar Kelas VI dari CP dan TP yang ditempel guru. Output wajib ditinjau; jangan kirim data pribadi siswa.\n- POST `/v1/llm` — endpoint legacy; JSON `{ "task": "general-writing|research|software-help", "prompt": "..." }`.

Endpoint legacy dibatasi body 20 KiB/prompt 10.000 karakter. Endpoint `/v1/ai/generate` dibatasi body 48 KiB/input 40.000 karakter dan output maksimal 2.048 token. Model ditentukan server-side melalui `AI_MODEL`. Permintaan berbayar/fallback berbayar ditolak.

## Deployment melalui Cloudflare Workers Builds

1. Cloudflare Dashboard → Workers & Pages → Create application → GitHub.
2. Otorisasi Cloudflare GitHub App hanya untuk repository `omahaksara/ruangkelas`, bukan semua repository.
3. Pilih branch produksi `main`; Root directory: `worker`; Build command: kosong; Deploy command: `npx wrangler deploy`.
4. Nama Worker harus `kelasku-ai`, sesuai `wrangler.toml`.
5. Setelah Worker dibuat, buka Settings → Variables and Secrets → Variables, lalu tambahkan:
   - `GOOGLE_CLIENT_ID`: Web OAuth Client ID.
   - `OWNER_EMAIL`: email akun Google pemilik yang akan login.
6. Tambahkan Variable `AGENT_OFFICE_URL` dengan nilai `https://agent-office-rose.vercel.app`. Tambahkan Secret `AGENT_OFFICE_BRIDGE_TOKEN` (buat string acak panjang di password manager; jangan commit atau kirim lewat chat). `ALLOWED_ORIGIN` dan `AI_MODEL` sudah didefinisikan di `wrangler.toml`. `keep_vars = true` menjaga variabel yang diisi melalui Dashboard agar tidak dihapus oleh deployment Git berikutnya. Jangan memasukkan email pemilik ke file publik.
7. Pastikan Workers AI binding aktif sesuai `[ai]` pada Wrangler config. Gunakan Workers Free; jangan mengaktifkan upgrade atau metode pembayaran untuk kebutuhan awal.
8. Uji `/healthz`, lalu konfigurasi URL Worker dan Google Client ID di Pusat Kendali Kelasku.

## Jembatan AI Omahaksara\n\n1. Pada proyek Vercel Agent-Office, tambahkan Environment Variable `KELASKU_BRIDGE_TOKEN` dengan nilai rahasia yang sama persis dengan Secret `AGENT_OFFICE_BRIDGE_TOKEN` di Cloudflare Worker. Jangan gunakan `AGENT_OFFICE_ACCESS_CODE` untuk integrasi ini.\n2. Redeploy Agent-Office setelah menambahkan variable. Endpoint khusus `/api/education/generate` hanya menerima token server-ke-server, membatasi permintaan untuk Kelas VI Fase C, dan menggunakan `completeWithFreeFallback` (Gemini/Groq/OpenRouter free-only sesuai konfigurasi).\n3. Di Cloudflare Worker, set `AGENT_OFFICE_URL` sebagai Variable dan `AGENT_OFFICE_BRIDGE_TOKEN` sebagai Secret. Redeploy Worker. Secret tidak boleh dimasukkan ke halaman web atau repository.\n4. Uji login Google di Kelasku, lalu buat draf. Jika konfigurasi belum lengkap, endpoint akan menolak permintaan dengan pesan yang jelas.\n\n## Google sign-in

Buat OAuth 2.0 Client ID tipe Web application. Authorized JavaScript origin harus persis `https://omahaksara.github.io`. Redirect URI tidak diperlukan untuk Google Identity Services button/callback yang digunakan saat ini. Client ID bukan secret, tetapi tetap jangan menaruh OAuth client secret di frontend.

Worker memverifikasi Google ID token RS256, issuer, audience, expiry, email_verified, dan email pemilik. Token hanya dikirim melalui Authorization Bearer dari memori tab; jangan menyimpan atau membagikan token.

## Keamanan dan privasi

- CORS dibatasi pada origin yang ditentukan; CORS bukan pengganti autentikasi.
- Worker tidak menerima system role dari klien; system policy ditentukan di server.
- Tidak ada provider API key, fallback berbayar, retry otomatis, durable queue, atau penyimpanan prompt persisten.
- Katalog model Cloudflare menandai GLM-4.7-Flash sebagai Zero Data Retention. Tetap jangan kirim password, token, rahasia, data siswa, identitas, nilai, catatan konseling, atau dokumen pribadi.
- Data prompt dikirim ke Cloudflare Workers AI untuk inferensi. Jangan menganggap zero data retention sebagai jaminan kerahasiaan menyeluruh; baca ketentuan layanan dan lisensi model.
- Endpoint quota tidak membaca meter aktual. Pantau dashboard Workers AI.
- Jangan commit token, OAuth secret, atau file `.dev.vars`.

## Status

Source Worker dan endpoint Agent-Office sudah disiapkan. Koneksi nyata belum aktif sampai pemilik memasukkan `KELASKU_BRIDGE_TOKEN` di Vercel, `AGENT_OFFICE_BRIDGE_TOKEN` dan `AGENT_OFFICE_URL` di Cloudflare, memastikan Google OAuth, lalu melakukan deployment kedua layanan.
