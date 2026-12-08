# Referensi Repositori untuk Kelasku

**Tanggal audit:** 7 Desember 2026  
**Status:** riset awal berbasis README, dokumen arsitektur, dan file lisensi repositori.  
**Tujuan:** mengambil pola arsitektur dan pelajaran desain untuk Kelasku; bukan mengimpor aplikasi besar secara membabi buta.

## Ringkasan keputusan

Kelasku tetap menjadi satu workspace pribadi di `omahaksara/ruangkelas`. Tidak perlu membuat repo baru untuk setiap studio atau menggabungkan Invitation/TUNTAS ke dalam Kelasku.

Urutan referensi yang paling bernilai:

1. **Paperclip** — organisasi agen, goal alignment, pembagian tugas, izin, anggaran, heartbeat, audit dan evaluasi agen.
2. **DeepTutor** — aplikasi layanan pengetahuan, ruang kerja, retrieval dokumen, tutor multi-agent, sesi yang tahan gangguan, serta pemisahan capability/tool.
3. **Hermes Agent** — memori jangka panjang, skills yang dapat berkembang, tool integrations, approval dan personal-agent lifecycle.
4. **OpenHands Agent Canvas** — kendali beberapa coding agent, backend lokal/remote, automations, dan sandboxing.
5. **AFFiNE** — pengalaman workspace pengetahuan local-first: dokumen, papan visual, basis data, dan perencanaan.
6. **AppFlowy** — workspace dokumen, wiki, proyek, database dan task management.

**Keputusan implementasi:** adaptasi pola dan kontrak terlebih dahulu. Jangan menambahkan dependency runtime dari keenam proyek pada fase ini. Jangan menyalin source code sebelum memeriksa lisensi direktori, dependency pihak ketiga, dan kompatibilitas arsitektur.

## 1. Paperclip — agent organization / orchestration

- Repository: https://github.com/paperclipai/paperclip
- License di root: MIT.
- Stack dan bentuk produk menurut README: Node.js server + React UI; mengelola beberapa agent/harness/provider dalam satu organisasi.
- Konsep yang relevan: goals, org chart, task assignment, heartbeat, approvals, permissions, budgets, skills, run history, dan agent evaluations.
- Operasional yang perlu diperhatikan: README menjelaskan setup lokal dengan embedded PostgreSQL dan local file storage; produksi diarahkan ke PostgreSQL sendiri. Ini bukan komponen statis yang dapat dipasang begitu saja ke GitHub Pages.

### Pelajaran untuk Kelasku

- Jadikan **Project → Goal → Job → Job Step → Agent → Artifact** sebagai hubungan eksplisit.
- Setiap agent punya role, tanggung jawab, batas alat, batas pemakaian, dan pemilik yang jelas.
- Orchestrator membagi tugas; agent worker mengerjakan; auditor memeriksa; owner menyetujui aksi berdampak.
- Tampilkan siapa mengerjakan apa, status, hasil, biaya/kuota bila tersedia, dan riwayat.
- Heartbeat atau jadwal bukan berarti agen bebas berjalan 24/7. Jalankan hanya pada runtime yang benar-benar tersedia dan punya batas waktu/biaya.

### Jangan ditiru mentah-mentah

- Jangan membawa seluruh stack Node/Postgres ke Kelasku saat ini.
- Jangan membuat klaim autonomous 24/7 pada PWA/edge runtime gratis.
- Jangan memberi agent hak akses global ke semua repo dan semua proyek.

## 2. DeepTutor — knowledge workspace / learning agents

- Repository: https://github.com/HKUDS/DeepTutor
- License: Apache-2.0.
- README menyebut sistem lifelong personalized tutoring; repo menyediakan aplikasi desktop dan workspace web, serta CLI/agent-native workflow.
- Dokumen arsitektur: https://github.com/HKUDS/DeepTutor/blob/main/docs-for-dev/ARCHITECTURE.md
- Pola arsitektur yang terlihat: CLI, WebSocket, dan SDK masuk ke application service bersama; service mengoordinasikan sesi/runtime, turn engine, orchestrator, capability, agent loop, dan tool registry. Ada session persistence, replay, cancellation, dan worker coordination.
- README menyebut penggunaan LlamaIndex untuk RAG/document indexing, LightRAG, serta beberapa proyek agent lain dalam ekosistemnya. Versi dan dependency perlu diperiksa ulang sebelum mengadopsi.

### Pelajaran untuk Kelasku

- Dokumen pengguna harus menjadi sumber pengetahuan dengan provenance: asal file, project, tanggal, dan tingkat kepercayaan.
- Buat Context Builder/Retrieval per proyek; jangan mencampur semua memori tanpa izin.
- Studio Pendidikan dapat memiliki capability khusus: menjelaskan materi, menyusun bahan ajar, membuat latihan, dan mengevaluasi draft. Data siswa tetap dikecualikan sampai kontrol privasi siap.
- Simpan sesi dan checkpoint sehingga pekerjaan panjang dapat dilanjutkan; UI bukan satu-satunya tempat state berada.
- Tool dan capability berbeda: tool adalah operasi terbatas; capability adalah satu pekerjaan utuh yang mengatur rangkaian langkah.

### Jangan ditiru mentah-mentah

- Jangan menganggap seluruh DeepTutor bisa berjalan gratis pada GitHub Pages.
- Stack Python/desktop dan kebutuhan model/embedding dapat menambah beban hosting, RAM, storage, dan biaya API.
- Jangan mengirim dokumen rahasia ke provider eksternal tanpa kebijakan data yang jelas.

## 3. Hermes Agent — personal agent / memory / skills

- Repository: https://github.com/NousResearch/hermes-agent
- License di root: MIT.
- Deskripsi proyek: personal agent yang berkembang bersama pengguna. README dan struktur repo menunjukkan fokus pada agent runtime, approval, tools, dan integrasi.
- Nilai utama untuk Kelasku bukan UI-nya, melainkan desain skills, memori, dan batas kemampuan agent.

### Pelajaran untuk Kelasku

- Skills harus berupa paket kemampuan yang punya nama, deskripsi, versi, instruksi, input/output, tools yang dibutuhkan, dan tingkat risiko.
- Pisahkan memori preferensi workspace, memori proyek, dan catatan per-job.
- Memori harus punya sumber/provenance, tanggal, tingkat kepercayaan, retensi, dan scope berbagi.
- Agent tidak otomatis mendapat seluruh skill atau tool; capability diberikan sesuai tugas dan izin.

### Jangan ditiru mentah-mentah

- Jangan memberi shell, browser, atau akses file luas secara default.
- Jangan menyimpan token/API key di memory atau prompt.
- Skill pihak ketiga harus ditinjau sebagai kode/instruksi tidak tepercaya sebelum dipasang.

## 4. OpenHands Agent Canvas — coding agents / automations

- Repository: https://github.com/OpenHands/OpenHands
- License di root: MIT.
- README terkini menampilkan Agent Canvas sebagai developer control center untuk OpenHands, Claude Code, Codex, Gemini, Pi, OpenCode, dan agent yang kompatibel ACP.
- Menyediakan backend lokal, Docker, VM, dan remote; automations dapat dijalankan terjadwal atau lewat webhook.
- Quickstart memperingatkan bahwa mode tanpa sandbox memberi agent akses penuh ke filesystem mesin. Docker sandbox disediakan sebagai alternatif.

### Pelajaran untuk Kelasku

- Studio Pengembangan perlu memiliki adapter untuk agent eksternal, bukan mengikat seluruh produk ke satu coding agent.
- Backend agent bisa lokal atau remote; UI Kelasku cukup mengelola job, izin, status, dan hasil.
- Setiap pekerjaan kode harus memiliki workspace/repo yang dibatasi, diff yang dapat diperiksa, tes, dan approval sebelum perubahan production.
- Automation dipicu jadwal/webhook hanya bila runtime persisten dan autentikasi tersedia.

### Jangan ditiru mentah-mentah

- Jangan menjalankan coding agent dengan akses ke seluruh filesystem.
- Jangan mengaktifkan webhook publik tanpa autentikasi, replay protection, rate limit, dan log.
- Docker, VM, Node 24, dan proses agent persisten bukan target realistis untuk GitHub Pages saja.

## 5. AFFiNE — knowledge workspace / local-first UX

- Repository: https://github.com/toeverything/AFFiNE
- License **campuran**, bukan satu lisensi sederhana untuk seluruh repository:
  - Root LICENSE menyatakan sebagian isi MIT.
  - `packages/backend/server` memiliki EE License dengan pembatasan produksi/subscription.
  - LICENSE juga menyebut bagian yang disertakan dalam Community Edition atau disajikan client-side tunduk pada MPL-2.0.
  - Third-party components tetap mengikuti lisensi masing-masing.
- Konsep produk: dokumen, whiteboard/edgeless canvas, knowledge management, planning, dan database dalam satu workspace.

### Pelajaran untuk Kelasku

- Satu artefak bisa tampil sebagai dokumen, kartu, tabel, atau papan tanpa menggandakan sumber datanya.
- Hubungkan catatan, proyek, keputusan, dan file melalui relasi.
- Local-first dan ekspor portabel penting agar data pribadi tidak terkunci pada satu server.
- UX workspace dapat menggabungkan editor dan canvas, tetapi fitur perlu bertahap agar mobile tetap ringan.

### Batasan

- Jangan menyalin backend AFFiNE atau mengasumsikan semua source boleh dipakai secara bebas.
- Jika suatu saat mengambil kode, audit file dan lisensi dependency per direktori terlebih dahulu.

## 6. AppFlowy — workspace / database / project UX

- Repository: https://github.com/AppFlowy-IO/AppFlowy
- License root: AGPL-3.0.
- Deskripsi proyek: open-source collaborative workspace untuk projects, wikis, task management, database, dan AI.

### Pelajaran untuk Kelasku

- Proyek, wiki, tugas, dan database dapat menjadi satu model workspace yang saling terhubung.
- Studio harus menggunakan komponen UI dan domain data yang konsisten.
- Pisahkan fitur inti dari integrasi AI agar workspace tetap berguna saat provider AI tidak tersedia.

### Batasan

- AGPL-3.0 memiliki kewajiban copyleft jaringan untuk versi yang dimodifikasi dan digunakan melalui jaringan dalam kondisi yang dicakup lisensi. Jangan menyalin atau menggabungkan kode AppFlowy ke Kelasku tanpa memahami konsekuensinya.
- Gunakan sebagai referensi UX/domain model terlebih dahulu.

## Pemetaan referensi ke modul Kelasku

| Modul Kelasku | Referensi utama | Pola yang akan dipelajari |
|---|---|---|
| Command Center | Paperclip, Hermes | tujuan, delegasi, status, kontrol owner |
| Project Hub | Paperclip, AppFlowy | project-goal-task-artifact relations |
| Agent Registry | Paperclip, Hermes | role, skill, provider, tool permissions |
| Orchestrator / Job Runtime | Paperclip, DeepTutor | durable jobs, steps, checkpoints, retry, cancel |
| Memory & Knowledge | DeepTutor, Hermes, AFFiNE | provenance, retrieval, scope, local-first |
| Artifact Library | AFFiNE, AppFlowy | dokumen, tabel, papan, relasi |
| Approval & Audit | Paperclip, OpenHands | diff preview, approval gate, audit trail |
| Development Studio | OpenHands, Paperclip | isolated workspace, external agent adapters, tests |
| Education Studio | DeepTutor | source-grounded learning capabilities, question generation |
| Automation | Paperclip, OpenHands | schedule/webhook dengan auth dan bounded execution |

## Keputusan arsitektur yang harus dipertahankan

1. **Satu repo Kelasku.** Semua studio adalah modul di repo yang sama; tidak membuat repo baru untuk setiap inspirasi.
2. **Invitation dan TUNTAS tetap terpisah.** Kelasku boleh menghubungkan repositori secara eksplisit, bukan memindahkan source atau data klien.
3. **Local-first, bukan local-only.** IndexedDB adalah cache/workspace lokal awal; ekspor dan backup wajib. Sinkronisasi cloud adalah fase terpisah setelah auth, enkripsi, dan conflict resolution siap.
4. **Provider-neutral.** Model/provider adalah adapter. Tidak ada paid fallback otomatis.
5. **Human-in-the-loop.** Persetujuan browser saat ini hanya catatan lokal; sebelum ada aksi server-side, server harus memverifikasi identitas, scope, status approval, dan target.
6. **Least privilege.** Agent hanya memperoleh project, repo, file, dan tools yang diperlukan untuk satu job.
7. **No sensitive data in public repo.** Jangan masukkan data siswa, nilai, konseling, RSVP klien, OAuth token, API key, atau backup pribadi ke Git.
8. **No fake autonomy.** PWA/Pages tidak menjalankan pekerjaan 24/7 dengan sendirinya. Background execution butuh runtime persisten yang nyata dan dibatasi.
9. **Free-first dengan batas realistis.** Infrastruktur, provider, model, storage, dan kuota gratis bisa berubah. Jika kuota habis, job berhenti dengan pesan yang jelas; tidak pindah ke layanan berbayar diam-diam.

## Rencana tindak lanjut

### Fase A — audit lanjutan (sebelum mengadopsi kode)
- Periksa struktur direktori dan modul runtime setiap repo.
- Baca threat model/security policy, dokumentasi deployment, dan dependency/license notices.
- Catat kebutuhan RAM/CPU/storage, database, model, embedding, dan layanan eksternal.
- Tandai fitur yang dapat diadaptasi sebagai kontrak kecil tanpa membawa stack besar.

### Fase B — desain Kelasku
- Rancang Agent Registry dan Skill Manifest.
- Rancang Job/Step/Checkpoint persistence.
- Rancang tool permission matrix dan approval enforcement server-side.
- Rancang project-scoped retrieval dengan provenance.
- Rancang adapter contract agar agent eksternal dapat dihubungkan kemudian.

### Fase C — implementasi bertahap
- Pertahankan fondasi Kelasku yang sudah ada.
- Implementasikan model data dan mock adapters terlebih dahulu.
- Tambahkan browser acceptance tests untuk UI mobile sebelum mengaktifkan konektor nyata.
- Integrasi provider, GitHub, Drive, dan agent eksternal dilakukan satu per satu setelah auth dan security review.

## Sumber primer

- Paperclip: https://github.com/paperclipai/paperclip
- Paperclip license: https://github.com/paperclipai/paperclip/blob/master/LICENSE
- DeepTutor: https://github.com/HKUDS/DeepTutor
- DeepTutor architecture: https://github.com/HKUDS/DeepTutor/blob/main/docs-for-dev/ARCHITECTURE.md
- DeepTutor license: https://github.com/HKUDS/DeepTutor/blob/main/LICENSE
- Hermes Agent: https://github.com/NousResearch/hermes-agent
- Hermes license: https://github.com/NousResearch/hermes-agent/blob/main/LICENSE
- OpenHands Agent Canvas: https://github.com/OpenHands/OpenHands
- OpenHands license: https://github.com/OpenHands/OpenHands/blob/main/LICENSE
- AFFiNE: https://github.com/toeverything/AFFiNE
- AFFiNE root license: https://github.com/toeverything/AFFiNE/blob/canary/LICENSE
- AFFiNE backend server license: https://github.com/toeverything/AFFiNE/blob/canary/packages/backend/server/LICENSE
- AFFiNE MIT license file: https://github.com/toeverything/AFFiNE/blob/canary/LICENSE-MIT
- AppFlowy: https://github.com/AppFlowy-IO/AppFlowy
- AppFlowy license: https://github.com/AppFlowy-IO/AppFlowy/blob/main/LICENSE

---

**Catatan audit:** ini adalah audit awal repositori dan lisensi pada tanggal di atas, bukan audit keamanan independen atau legal opinion. Status branch, lisensi, dependency, dan kebijakan deployment harus diperiksa ulang sebelum setiap pengambilan kode.
