# Kelasku AI Worker — persiapan Fase 2

**Belum dideploy dan belum terhubung ke UI.** Tidak ada API key atau kredensial pemilik dalam repo.

## Endpoint
- GET /healthz — pemeriksaan hidup.
- GET /v1/quota — login pemilik; status provider-managed, bukan meter kuota aktual.
- POST /v1/ai/generate — kontrak provider-neutral untuk runtime Kelasku; menerima requestId, task, messages user/assistant, maxOutputTokens, dan providerPolicy; saat ini hanya adapter Gemini.
- POST /v1/llm — endpoint legacy; JSON: { "task": "general-writing|research|software-help", "prompt": "..." }.

Endpoint legacy dibatasi body 20 KiB/prompt 10.000 karakter. Endpoint `/v1/ai/generate` dibatasi body 48 KiB/input 40.000 karakter dan output maksimal 2.048 token. Model dikonfigurasi server-side. File wrangler.toml sengaja berisi placeholder; Worker menolak generate request selama placeholder belum diganti.

## Persiapan deployment manual
1. Buat OAuth 2.0 Web client di Google Cloud Console; JavaScript origin: https://omahaksara.github.io.
2. Buat Worker Cloudflare bernama kelasku-ai.
3. Ganti placeholder vars ALLOWED_ORIGIN, GOOGLE_CLIENT_ID, OWNER_EMAIL, GEMINI_MODEL sesuai konfigurasi nyata dan pilih model yang benar-benar tersedia pada tier akun. Jangan menebak nama model atau menganggap semua akun mendapat kuota gratis.
4. Tambahkan GEMINI_API_KEY melalui Cloudflare > Worker > Settings > Variables and Secrets sebagai **Secret**.
5. Periksa konfigurasi dan uji hanya dengan prompt dummy non-sensitif sebelum menghubungkan UI.

## Pengamanan dan keterbatasan
- Memverifikasi tanda tangan Google ID token RS256, issuer, audience, expiry, email_verified, dan email pemilik.
- CORS dibatasi pada origin yang ditentukan; CORS bukan pengganti autentikasi.
- Sertifikat Google di-cache sementara per isolate.
- Belum ada login UI, rate limit global, penyimpanan kuota, audit log persisten, durable job queue, atau browser test. Endpoint `/v1/ai/generate` baru menyamakan kontrak API; belum ada koneksi dari UI Kelasku.
- Workers Free: 100.000 request/hari, CPU 10 ms per request. Verifikasi RSA wajib diuji di deployment nyata; jangan beralih ke paket berbayar otomatis.
- Endpoint quota tidak menunjukkan pemakaian aktual Gemini. 429 menghentikan request, tanpa retry otomatis.
- System instruction bukan DLP. Worker tidak dapat menjamin prompt bebas data pribadi. Jangan kirim data siswa, identitas, nilai, catatan konseling, atau dokumen sekolah pribadi.
- Gemini API Free adalah Unpaid Service: Google menyatakan input dan output dapat digunakan untuk meningkatkan produk, dan human reviewer dapat memeriksa input/output. Jangan kirim data sensitif, rahasia, atau data pribadi apa pun. Gunakan hanya tugas umum yang sudah disamarkan.
- Jangan commit .dev.vars, OAuth secret, token, atau API key.
