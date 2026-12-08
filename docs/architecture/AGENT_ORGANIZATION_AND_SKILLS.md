# Kelasku — Organisasi AI dan Sistem Skill

Status: katalog rancangan pada PR #12; belum ada agen otonom atau worker yang berjalan.

## Tata kelola

Pemilik manusia adalah otoritas tertinggi dan satu-satunya pihak yang dapat memberi persetujuan final. CEO AI hanya koordinator operasional. Tidak ada agen yang dapat menyetujui tindakannya sendiri, memberi izin, mengubah kebijakan, mengelola rahasia, atau mengklaim sebagai pemilik.

## Struktur awal

- Pemilik: arah, prioritas, persetujuan, anggaran dan keputusan akhir.
- Direktur Utama / CEO: menerima mandat dan membagi pekerjaan.
- Divisi Pendidikan: perangkat ajar; data siswa sensitif dikecualikan.
- Divisi Riset: pencarian dan sintesis sumber.
- Divisi Editorial: penulisan dan konten.
- Divisi Teknologi: audit dan review kode; akses tulis repo belum tersedia.
- Divisi Operasional: dukungan proses bisnis; tindakan terhadap klien memerlukan persetujuan.
- Sekretaris Perusahaan: arsip, memori dan provenance.
- Auditor Internal: pemeriksaan mutu dan kepatuhan.

## Batas teknis

- Agent adalah definisi peran; Assignment adalah mandat terbatas; Run adalah satu percobaan eksekusi. Ketiganya tidak boleh disatukan.
- Katalog agen dan skill saat ini hanya metadata statis. Semua agen catalog_only; belum ada delegasi multi-agent atau eksekusi latar belakang.
- Skill berupa metadata deklaratif, bukan JavaScript, shell, plugin bebas, atau endpoint jarak jauh.
- Tool allowlist dimulai dari baca/cari/draf. Tidak ada tool untuk menulis repo, menghapus file, mengirim pesan, mengubah billing, atau mengelola secret.
- Skill impor tidak dipercaya dan tidak dapat diaktifkan otomatis.
- Batas jumlah langkah, panggilan, input, output, dan deadline harus ditegakkan kembali oleh runtime/server, bukan hanya UI.
- Provider katalog tidak berarti provider aktif. Tidak ada API key di browser/repo dan tidak ada fallback berbayar.
- Persetujuan yang tersimpan di UI belum menjadi enforcement. Backend wajib memeriksa pemilik, scope, aksi, resource, dan masa berlaku saat eksekusi.

## Tahap berikutnya

1. Assignment/Run/Step/Checkpoint dan idempotency.
2. Hak akses per tool dan validasi server-side.
3. Antrean persisten dan worker gratis yang memiliki batas kuota.
4. Delegasi terukur, jejak provenance, dan replay tests.
5. Baru kemudian koneksi provider nyata dengan kuota gratis yang diverifikasi.

Tidak ada kode pihak ketiga yang disalin untuk katalog ini.


## Model penugasan dan run lokal

Implementasi awal menambahkan `kelasku/core/orchestration.js`. Setiap pekerjaan memperoleh Assignment berisi PIC spesialis, auditor, proyek, studio, dan scope default-deny. Setiap Run memiliki tiga Step: koordinasi CEO, produksi spesialis, dan pemeriksaan auditor. Run dan Step tersimpan sebagai metadata di record job IndexedDB; belum menjadi queue server, multi-agent execution, atau background worker. Transisi run divalidasi dan diuji. Retry dari status gagal membuat run baru secara konseptual melalui transisi ke antrean, sedangkan riwayat detail lintas percobaan masih menjadi pekerjaan fase berikutnya.
