# Kelasku — Deep Dive Arsitektur Agent, Memory, dan Workflow

**Tanggal:** 7 Desember 2026  
**Status:** pembacaan kode terpilih pada branch utama repositori referensi; bukan audit seluruh codebase.  
**Repositori target:** `omahaksara/ruangkelas`, branch `feat/kelasku-platform-foundation`.

Dokumen ini melanjutkan `REFERENCE_REPOSITORIES_2026-12.md`. Fokusnya bukan daftar fitur, tetapi pola implementasi yang terlihat di source code dan konsekuensi desainnya untuk Kelasku.

## Kesimpulan eksekutif

Jangan membangun "AI team" sebagai beberapa chat yang saling mengirim prompt. Bangun **control plane kecil** yang menyimpan tujuan, job, agent assignment, izin, langkah, checkpoint, hasil, dan bukti. Eksekusi agen adalah lapisan terpisah yang dapat diganti.

Tiga repositori memberi pelajaran berbeda:

- **Paperclip:** control plane dan governance. Agen adalah worker eksternal; control plane memegang identitas, penugasan, status, tujuan, biaya, otorisasi, dan audit.
- **DeepTutor:** capability runtime. Orchestrator memilih satu capability, capability menjalankan agent loop atau pipeline, lalu menggunakan tool registry yang telah disediakan.
- **Hermes:** personal agent runtime. Memory provider, delegation, worker ledger, resumable records, tool guardrails, dan approval provenance dipisahkan ke modul khusus.

**Keputusan untuk Kelasku:** adaptasi konsep dan kontrak, bukan fork/instalasi ketiganya. Ketiganya memiliki kebutuhan runtime dan dependensi jauh di atas shell PWA Kelasku saat ini.

---

## A. Paperclip — control plane, assignment, permission, dan pemulihan

Sumber yang dibaca:
- [What is Paperclip?](https://github.com/paperclipai/paperclip/blob/master/docs/start/what-is-paperclip.md)
- [Task Watchdog](https://github.com/paperclipai/paperclip/blob/master/doc/TASK-WATCHDOG.md)
- [Runner permission policy](https://github.com/paperclipai/paperclip/blob/master/packages/paperclip-runner/src/drivers/acpx/permission-policy.ts)
- [Run resource contracts](https://github.com/paperclipai/paperclip/blob/master/packages/adapter-utils/src/acpx-engine/run-contracts.ts)
- [Run resource ledger](https://github.com/paperclipai/paperclip/blob/master/packages/adapter-utils/src/acpx-engine/run-resource-ledger.ts)
- [Runner permission catalog](https://github.com/paperclipai/paperclip/blob/master/packages/adapter-utils/src/paperclip-runner-permissions.ts)

### A1. Control plane tidak sama dengan agent runtime

Dokumentasi Paperclip secara eksplisit memisahkan:
- Control plane: registry agent, struktur organisasi, goal, assignment, status, budget, heartbeat, audit.
- Execution services/adapters: proses agen yang berjalan di runtime berbeda dan melaporkan kembali ke control plane.

**Adaptasi Kelasku:** Kelasku mengatur pekerjaan dan izin; model/provider/agent runtime melakukan eksekusi. Ini memungkinkan provider atau coding agent diganti tanpa mengubah project/job data model.

### A2. Assignment harus punya identitas dan batas kewenangan

Kode permission Paperclip menunjukkan bahwa tool/action tidak boleh dipercaya hanya dari nama atau metadata yang dikirim provider. Efek suatu tool diperiksa melalui katalog operasi internal. Operasi yang tidak dikenal tidak otomatis diizinkan. Sebagian workflow internal yang dibatasi dapat diizinkan, sedangkan operasi lain meminta approval atau gagal tertutup jika handler approval tidak tersedia.

**Adaptasi Kelasku:**
- Setiap agent assignment terikat ke `projectId`, `jobId`, `agentId`, dan satu scope izin.
- Jangan memberi agent token GitHub umum. Berikan akses repo/operasi tertentu melalui backend adapter.
- Tool baru default-nya `disabled` atau `approval_required`, bukan `allow`.
- UI approval tidak cukup. Backend harus memvalidasi actor, target, project scope, job, expiry, dan approval status saat aksi benar-benar dijalankan.

### A3. Resource lifecycle harus eksplisit

Run resource ledger Paperclip memiliki state `open → sealed → consumed`. Resource didaftarkan satu kali, daftar resource wajib diverifikasi sebelum run dianggap siap, lalu kepemilikan resource dipindahkan satu kali ke tahap settlement. Cleanup dikelompokkan berdasarkan masa hidup; cleanup startup dijalankan bila startup gagal, cleanup per-run berjalan saat settlement. Semua cleanup tetap dicoba meskipun salah satunya gagal.

**Adaptasi Kelasku:** nanti setiap job execution perlu lifecycle eksplisit:
1. validasi assignment dan izin;
2. acquire runtime/workspace;
3. seal daftar resource;
4. execute;
5. settle output/status;
6. release resource dan catat error cleanup.

Jangan biarkan koneksi, file lock, temp workspace, atau proses anak tertinggal ketika job dibatalkan atau gagal.

### A4. Watchdog bukan "jalankan ulang semua yang diam"

Task watchdog Paperclip bersifat opt-in per issue tree. Ia baru bekerja ketika seluruh subtree berhenti dan tidak ada jalur continuation aktif. Tugas watchdog adalah memeriksa bukti apakah pekerjaan benar-benar selesai/terblokir atau berhenti secara keliru, lalu memulihkan jalur kerja bila perlu. Paperclip membedakan ini dari silent active-run watchdog dan liveness recovery.

**Adaptasi Kelasku:** gunakan tiga mekanisme terpisah:
- heartbeat/liveness untuk mengetahui proses masih hidup;
- timeout untuk mendeteksi proses aktif tanpa progres;
- verifier untuk memeriksa pekerjaan yang berhenti dengan hasil yang meragukan.

Jangan otomatis retry kegagalan policy, kesalahan input, atau tindakan yang butuh keputusan pemilik.

### A5. Model data minimum yang disarankan

`Agent` adalah definisi kemampuan; `Assignment` adalah pemberian tugas spesifik kepada agent; `Run` adalah satu percobaan eksekusi. Ketiganya jangan digabung.

| Entitas | Field inti |
|---|---|
| Agent | id, name, role, provider, model, status, skillIds |
| Assignment | id, projectId, jobId, agentId, scope, permissionProfile, assignedAt |
| Run | id, assignmentId, status, startedAt, endedAt, attempt, runtimeRef |
| RunStep | id, runId, sequence, kind, status, inputRef, outputRef |
| Approval | id, runId, action, target, requestedBy, decision, expiresAt |
| Usage | runId, provider, model, input/output units, estimated cost, quota source |

Jangan masukkan API key, OAuth token, atau rahasia ke record tersebut.

---

## B. DeepTutor — orchestrator, capability, context budget, knowledge manifest

Sumber yang dibaca:
- [Architecture](https://github.com/HKUDS/DeepTutor/blob/main/docs-for-dev/ARCHITECTURE.md)
- [Chat orchestrator](https://github.com/HKUDS/DeepTutor/blob/main/deeptutor/runtime/orchestrator.py)
- [Context budget](https://github.com/HKUDS/DeepTutor/blob/main/deeptutor/agents/loop/context_budget.py)
- [Knowledge manifest](https://github.com/HKUDS/DeepTutor/blob/main/deeptutor/knowledge/manifest.py)
- [Knowledge module](https://github.com/HKUDS/DeepTutor/tree/main/deeptutor/knowledge)
- [Memory evaluation](https://github.com/HKUDS/DeepTutor/tree/main/deeptutor/services/memory)

### B1. Capability lebih baik daripada prompt raksasa

Arsitektur DeepTutor menggambarkan alur: aplikasi → session store/runtime coordinator → turn engine → orchestrator → capability terpilih → agent loop atau staged pipeline → authorized tool registry. Ada stream bus untuk event per turn.

Orchestrator menerima UnifiedContext, membuat session ID bila belum ada, memvalidasi knowledge base yang diminta, lalu memilih capability. Ini membuat jalur kerja berbeda (chat, research, question generation, math animation, notebook) tidak harus dipaksakan ke satu prompt dan satu loop.

**Adaptasi Kelasku:** definisikan capability yang jelas:
- `education.lesson_plan`
- `education.question_set`
- `education.explain_topic`
- `research.source_review`
- `writing.draft`
- `development.code_review`
- `business.report_summary`

Setiap capability memiliki input schema, output schema, allowed tools, budget, dan verification steps. Capability tidak otomatis diberi hak mengubah file/repo.

### B2. Ukur context dari request yang benar-benar dikirim

DeepTutor context budget menekankan bahwa pengukuran harus berasal dari prompt blocks, tool schemas, dan messages yang benar-benar dipakai provider, bukan hitungan ulang yang bisa berbeda dari request sebenarnya. Readout budget adalah informasi; kegagalannya tidak boleh menggagalkan giliran utama.

**Adaptasi Kelasku:** catat token/karakter estimasi berdasarkan prompt final yang dikirim. Pisahkan:
- instruksi sistem;
- memori terpilih;
- dokumen/sumber;
- skill;
- tool schema;
- percakapan/job context.

Jika belum punya tokenizer/provider usage, tampilkan sebagai estimasi, jangan menyebutnya angka token aktual.

### B3. Knowledge manifest mencegah AI mengarang inventaris

DeepTutor membedakan retrieval passage dari inventaris knowledge base. RAG dapat menjawab "apa isi materi", tetapi tidak bisa memastikan "berapa file yang diunggah" jika model hanya melihat potongan hasil retrieval. Manifest dibuat dari daftar dokumen yang benar-benar diketahui, sementara tool terpisah dapat menampilkan daftar penuh. Untuk sumber remote yang tidak bisa dihitung, sistem menandainya sebagai non-enumerable, bukan mengarang angka nol.

**Adaptasi Kelasku:** Artifact/Knowledge Library perlu manifest:
- nama file/dokumen;
- project scope;
- sumber dan lokasi;
- ukuran/jenis;
- status indexing;
- waktu terakhir diperbarui;
- apakah inventaris lengkap atau parsial.

AI harus bisa menjawab "dokumen mana yang tersedia?" dari manifest, bukan dari tebakan retrieval.

### B4. Streaming event harus punya identitas sesi dan turn

Orchestrator menyimpan session ID dan mengirim event yang membawa capability, session ID, dan turn ID. Ini memudahkan UI memisahkan event dari beberapa sesi atau pekerjaan.

**Adaptasi Kelasku:** event job harus memiliki `projectId`, `jobId`, `runId`, `stepId`, `sequence`, dan timestamp. UI tidak boleh menggabungkan output dua job hanya karena datang bersamaan.

---

## C. Hermes Agent — memory provider, durable delegation, resume, approval provenance

Sumber yang dibaca:
- [Memory manager](https://github.com/NousResearch/hermes-agent/blob/main/agent/memory_manager.py)
- [Worker delegation ledger](https://github.com/NousResearch/hermes-agent/blob/main/agent/subagents/worker_ledger.py)
- [Resumable subagents](https://github.com/NousResearch/hermes-agent/blob/main/agent/subagents/resumable.py)
- [Approval gate](https://github.com/NousResearch/hermes-agent/blob/main/approval/gate.py)
- [Approval provenance](https://github.com/NousResearch/hermes-agent/blob/main/approval/provenance.py)
- [Tool guardrails](https://github.com/NousResearch/hermes-agent/blob/main/agent/tool_guardrails.py)
- [Skill bundles](https://github.com/NousResearch/hermes-agent/blob/main/agent/skill_bundles.py)

### C1. Memory provider perlu batas dan fallback

Hermes MemoryManager memisahkan host memory manager dari provider. Built-in provider selalu diizinkan; hanya satu external provider yang dapat diregistrasi pada satu waktu untuk menghindari konflik dan pembengkakan tool schema. Kode juga membatasi timeout prefetch, drain saat shutdown, jumlah panggilan provider yang macet, dan jumlah in-flight call.

**Adaptasi Kelasku:** mulai dengan provider lokal IndexedDB. Buat interface provider, tetapi jangan menyalakan external vector DB. Bila suatu saat provider eksternal dipasang, batasi timeout, ukuran data, jumlah request, dan failure mode. Memory provider yang lambat tidak boleh membuat workspace gagal dibuka.

### C2. Delegation memerlukan ledger yang tahan restart

Hermes worker ledger mengarahkan dispatch/complete/claim/ack/defer/release melalui persistence store yang sudah ada. Ia memeriksa bahwa worker process benar-benar pemilik store dan parent session cocok; worker tidak boleh mengambil peran owner. Ini bukan sekadar menyimpan daftar child agent di memori proses.

**Adaptasi Kelasku:** multi-agent masa depan perlu durable outbox/queue:
- dispatch hanya sekali berdasarkan idempotency key;
- worker claim dengan lease;
- worker ack setelah hasil tersimpan;
- retry memakai idempotency;
- stale claim dapat dilepas setelah lease habis;
- parent job mengetahui status child.

Tanpa durable store dan server runtime, Kelasku belum bisa mengklaim memiliki background agent yang tahan restart.

### C3. Resume harus berdasarkan penyebab berhenti

Hermes menyimpan record resumable subagent dengan status, mode resume, next attempt, TTL, dan batas jumlah record yang dipin. Kegagalan timeout/rate-limit/overload bisa dijadwalkan ulang; shutdown dapat dilanjutkan saat boot; kegagalan policy diarahkan ke handoff; masalah payload/context bisa masuk jalur repair. Pekerjaan yang dihentikan pengguna tidak otomatis dipaksa hidup kembali.

**Adaptasi Kelasku:** klasifikasikan failure:
- retryable transient;
- retry after timestamp;
- repair required;
- owner decision required;
- permanently failed;
- user cancelled.

Jangan membuat tombol "retry semua" yang mengabaikan penyebab dan status approval.

### C4. Approval perlu provenance

Hermes approval provenance menyimpan alasan mengapa operasi yang terdeteksi berisiko tetap berjalan: allowlist, persetujuan permanen, atau keputusan dalam sesi. Provenance tidak membuat keputusan; ia hanya menjelaskan keputusan yang sudah sah.

**Adaptasi Kelasku:** setiap aksi yang disetujui harus dapat menjawab:
- siapa yang menyetujui;
- tindakan dan target apa;
- kapan disetujui;
- apakah hanya sekali atau berulang;
- scope project/job;
- sumber kebijakan/allowlist;
- apakah approval masih berlaku.

Approval lokal di browser Kelasku saat ini baru catatan. Enforcement baru sah ketika backend memeriksanya pada saat aksi dijalankan.

### C5. Guardrails mencegah loop tanpa progres

Hermes tool guardrails mengidentifikasi pengulangan tool identik, siklus tool berulang, batas pemanggilan per turn, dan tindakan yang menandai progres. Ini membantu menghentikan agent yang terus mengulang operasi tanpa kemajuan.

**Adaptasi Kelasku:** setiap run perlu budget:
- maksimal langkah;
- maksimal panggilan model;
- maksimal tool calls;
- deadline;
- batas output;
- batas retry;
- cancellation token.

Jika agent mengulang aksi identik tanpa perubahan, hentikan dan minta evaluasi ulang.

---

## D. Desain target Kelasku berdasarkan hasil pembacaan

### D1. Komponen logis

1. **Workspace UI:** Command Center, project switcher, agent roster, timeline, artifacts, approvals.
2. **Control Plane:** project, goal, job, assignment, agent registry, permission policy, usage.
3. **Job Orchestrator:** planner/capability selector, step runner, retry classifier, cancellation, checkpoint.
4. **Agent Adapters:** provider LLM, coding agent, research agent, local tools; semuanya melalui kontrak yang sama.
5. **Memory & Knowledge:** project-scoped memory, manifest, retrieval, source provenance.
6. **Execution Runtime:** worker lokal atau remote yang terisolasi. Bukan bagian dari GitHub Pages.
7. **Audit & Approval:** keputusan owner yang diverifikasi backend dan terikat pada aksi spesifik.

### D2. Kontrak job yang disarankan

Status:
`draft → queued → assigned → planning → running → waiting_approval → waiting_retry → succeeded | failed | cancelled`

Aturan:
- `succeeded` hanya jika capability menghasilkan output valid dan verifikasi yang diwajibkan lulus.
- `waiting_approval` menghentikan side effect; tidak boleh melanjutkan karena timeout.
- `waiting_retry` harus memiliki reason code dan nextAttemptAt.
- `cancelled` terminal untuk run itu; retry membuat run baru.
- perubahan status selalu mencatat actor, waktu, reason, dan previous state.

### D3. Agent role awal (bukan multi-agent otomatis)

Mulai dari katalog peran, tetapi aktifkan hanya satu agent generasi pada awal:
- **Coordinator:** memecah instruksi menjadi capability/job steps, tidak punya tool mutasi.
- **Researcher:** mencari dan merangkum sumber yang diizinkan.
- **Builder:** membuat draft/patch di workspace terisolasi.
- **Reviewer:** memeriksa hasil terhadap acceptance criteria.
- **Librarian:** menata artifact dan memory setelah persetujuan.

Pada fase awal, beberapa role dapat dijalankan oleh satu provider/model dengan prompt/capability berbeda. Jangan membuat lima worker berbayar hanya demi tampilan "tim AI".

### D4. Prioritas implementasi yang realistis

| Tahap | Pekerjaan | Bisa dikerjakan sebelum server? |
|---|---|---|
| 1 | Agent Registry + Skill Manifest + capability schemas | Ya |
| 2 | Job/Run/Step model, failure taxonomy, idempotency fields | Ya |
| 3 | Project-scoped memory provenance + knowledge manifest | Ya |
| 4 | Tool catalog + risk classification + permission matrix | Ya |
| 5 | Mock orchestrator, deterministic replay, UI timeline | Ya |
| 6 | Backend durable queue + server-side approval enforcement | Tidak |
| 7 | Worker runtime + isolated workspace + resume after restart | Tidak |
| 8 | External multi-agent delegation and scheduled automations | Tidak |

**Batas gratis:** GitHub Pages hanya menyajikan frontend statis. IndexedDB hanya menyimpan data di browser itu. Tidak ada background worker persisten di Pages. Untuk tahap 6–8 dibutuhkan runtime/server/queue yang nyata; layanan gratis memiliki limit dan dapat berubah. Jika tidak ada kapasitas, job harus berhenti/menunggu, bukan diam-diam memakai layanan berbayar.

---

## E. Audit gap terhadap fondasi Kelasku sekarang

Yang sudah ada pada branch PR #12:
- local Project Hub;
- local Job Manager;
- project-scoped Memory/Artifact Library;
- Activity Timeline;
- Approval Center lokal;
- AI Runtime dengan deterministic template planner dan mock adapter;
- UI koneksi Worker/OAuth/Gemini.

Yang belum ada dan jangan diklaim sudah ada:
- persistent server-side queue/outbox;
- agent registry runtime dan delegation antar-agent;
- durable run checkpoints;
- worker lease/claim/ack;
- retry taxonomy dan scheduled retry;
- server-side approval enforcement;
- scoped GitHub/file tools;
- retrieval/indexing dan knowledge manifest;
- real AI planner dan multi-step capability pipeline;
- browser acceptance test dan real-provider end-to-end test.

**Gap paling mendasar:** sekarang job adalah catatan lokal yang dapat dikirim ke satu endpoint generasi AI. Itu belum sama dengan job orchestration multi-agent yang dapat melanjutkan pekerjaan panjang setelah tab ditutup atau perangkat offline.

## F. Keputusan implementasi yang disarankan

1. Tambahkan Agent Registry dan Skill Manifest sebagai katalog deklaratif di Kelasku, nonaktif secara default.
2. Refactor Job menjadi Job → Run → Step; jangan mengubah worker runtime sebelum data model dan transisi stabil.
3. Tambahkan failure taxonomy, idempotency key, deadline, dan cancellation metadata.
4. Tambahkan capability schemas untuk tiap studio, dimulai dari tugas tanpa side effect.
5. Tambahkan project knowledge manifest dan source provenance sebelum RAG/vector search.
6. Ubah Approval Center ke request yang terikat pada aksi spesifik; tandai jelas bahwa enforcement server belum tersedia.
7. Bangun mock orchestrator dan replay tests sebelum menghubungkan provider/agent sungguhan.
8. Setelah backend/runtime dipilih dan diuji, baru hidupkan worker queue dan multi-agent.

## G. Keamanan dan batas data

- Tidak ada data murid, nilai, konseling, RSVP klien, atau dokumen sensitif dalam repo publik.
- Tidak ada token/API key dalam IndexedDB export, project memory, skill, prompt, atau log.
- Skill eksternal, prompt, dan hasil web adalah input tidak tepercaya; tidak dapat memberi dirinya sendiri permission.
- Tool write, delete, deploy, external messaging, dan cross-project access membutuhkan approval server-side.
- Default deny untuk tool yang belum terdaftar.
- Isolasi workspace dan jaringan diperlukan untuk coding agent; jangan pernah memberi akses penuh ke mesin/akun.
- Semua sumber dan output penting memiliki project scope serta provenance.

## Catatan audit

- Pembacaan ini adalah sampel file dan dokumentasi pada branch yang diperiksa, bukan audit keamanan menyeluruh.
- Paperclip dan Hermes bergerak aktif; nama file, perilaku, dan lisensi perlu diperiksa ulang sebelum implementasi.
- Tidak ada kode dari repositori tersebut yang disalin ke Kelasku dalam riset ini.
