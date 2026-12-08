# Omah Aksara AI Runtime — Tahap Fondasi

## Yang dibangun
- `runtime/ai-runtime.mjs`: gateway provider-neutral dengan provider manual sebagai default dan adapter Ollama lokal yang opt-in.
- `runtime/agent-orchestrator.mjs`: perencana tugas deterministik, pemetaan tugas ke peran agen, persetujuan CEO, dan eksekusi langkah berurutan.
- Model provider dan agen adalah komponen perangkat lunak. Mereka bukan akun AI independen dan tidak berjalan sendiri di latar belakang.

## Status kemampuan
| Kemampuan | Status |
|---|---|
| Membuat rencana dan membagi tugas ke peran agen | Tersedia sebagai modul |
| Handoff prompt manual | Tersedia |
| Panggilan model lokal Ollama | Adapter tersedia; perlu Ollama aktif dan izin CORS |
| Meta Llama | Bisa dipakai sebagai model Ollama jika model tersebut sudah dipasang; belum diuji pada perangkat pengguna |
| Meta AI consumer app | Tidak ada konektor resmi dalam modul ini |
| Provider cloud | Belum diaktifkan |
| Queue persisten lintas perangkat | Belum tersedia |
| Eksekusi latar belakang | Belum tersedia |
| Eksekusi tools, perubahan repo, merge, deploy | Sengaja tidak dilakukan oleh runtime ini |

## Cara pakai modul
Contoh import dari halaman yang mendukung ES modules:

```js
import { createAIRuntime } from "../runtime/ai-runtime.mjs";
import { createOrchestrator, approvePlan } from "../runtime/agent-orchestrator.mjs";

const runtime = createAIRuntime(); // default aman: manual handoff
const office = createOrchestrator(runtime);
const draft = office.plan({
  title: "Riset fitur video",
  goal: "Bandingkan opsi pemrosesan video gratis dan buat rekomendasi."
});
// CEO meninjau draft, lalu:
const approved = approvePlan(draft, "ceo");
// Untuk manual, hasil generate berupa prompt yang bisa disalin.
// Untuk Ollama, buat runtime dengan { provider: "ollama", ollama: { model: "llama3.2" } }
// lalu panggil runStep dengan { approved: true, allowModelCall: true }.
```

## Batas keamanan
1. Jangan pernah menaruh API key, password, token GitHub, atau service-account di JavaScript browser, Issue, atau commit.
2. Adapter Ollama hanya menerima `localhost`, `127.0.0.1`, atau `::1`. Jangan ubah pembatasan ini untuk menghubungkan IP publik.
3. Data siswa, nilai, absensi, catatan pembinaan, dan identitas pribadi tidak boleh dikirim ke model secara default. Gunakan contoh anonim.
4. Keluaran model adalah teks tidak tepercaya. Tidak dieksekusi sebagai kode, shell command, query database, atau instruksi deploy.
5. Persetujuan rencana dan langkah harus eksplisit. Persetujuan tidak berarti hasil sudah benar.
6. Tidak ada janji gratis tanpa batas: Ollama lokal memakai perangkat sendiri; layanan cloud dapat memiliki kuota, biaya, dan syarat tersendiri.

## Aktivasi Ollama lokal
- Pasang dan jalankan Ollama pada komputer pengguna.
- Unduh model yang sesuai kapasitas perangkat.
- Atur izin CORS Ollama agar halaman RuangKelas yang digunakan diizinkan.
- Gunakan model tag yang benar-benar muncul pada `ollama list`.
- Uji dengan prompt sintetis, bukan data siswa.
- Runtime ini belum menyediakan koneksi jarak jauh atau cloud worker.

## Tahap berikutnya
1. Tambahkan UI Command Center yang memakai modul ini tanpa mengubah modul data siswa.
2. Tambahkan penyimpanan antrean lokal dengan ekspor/impor JSON dan pemulihan.
3. Buat bridge Agent Office berbasis GitHub Issue setelah otorisasi aman dan validasi event diuji.
4. Pilih runtime cloud hanya jika ada hosting worker, autentikasi, penyimpanan rahasia, batas biaya, dan kontrol akses yang layak.
5. Jalankan uji browser di Android dan desktop sebelum dinyatakan siap.


## Batas persetujuan pada tahap ini
Status `approved` di modul JavaScript adalah gerbang alur kerja di sisi browser, bukan autentikasi atau otorisasi yang aman. Pengguna yang dapat mengubah JavaScript/browser dapat melewatinya. Karena itu modul ini belum boleh dipakai untuk tindakan berisiko, data sekolah multi-pengguna, atau operasi server. Persetujuan yang benar-benar ditegakkan harus diperiksa ulang di backend dengan identitas dan peran terverifikasi.
