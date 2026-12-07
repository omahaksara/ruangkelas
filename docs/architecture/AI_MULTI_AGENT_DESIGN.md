# AI Multi-Agent Design

**Status: Dirancang · 7 Desember 2026**

## Prinsip

Agen adalah konfigurasi peran di atas satu runtime, bukan proses otonom yang saling memanggil tanpa batas. Beberapa agen boleh memakai model/provider yang sama. Memisahkan peran tidak harus berarti memanggil model berkali-kali.

## Agen MVP

1. **Orchestrator / Planner** — mengubah instruksi menjadi rencana JSON, dependensi, kriteria penerimaan, dan estimasi biaya/panggilan.
2. **Generalist** — menjalankan pekerjaan menulis, riset, analisis, atau coding sesuai konfigurasi tugas.
3. **Auditor** — memeriksa hasil terhadap kriteria, konsistensi, sumber, dan batas keamanan.
4. **Librarian** — mengelola ringkasan proyek, indeks artefak, dan referensi yang diizinkan.

Agen spesialis seperti Designer, Developer, Researcher, atau Video Planner ditambahkan setelah pengujian menunjukkan peningkatan hasil yang terukur.

## Kontrak konfigurasi agen

```js
{
  id,
  name,
  role,
  systemPrompt,
  preferredProviders,
  allowedTools,
  maxCallsPerTask,
  outputSchema,
  approvalRequiredFor
}
```

Definisi agen adalah data konfigurasi. Agen tidak boleh menambahkan tools/izin sendiri atau mengubah allowlist.

## Kontrak provider

```js
Provider.generate({
  model,
  messages,
  maxOutputTokens,
  signal
}) -> {
  text,
  usage: { inputTokens, outputTokens },
  finishReason
}
```

Kemampuan seperti streaming, JSON mode, batas konteks, dan dukungan tool calling harus dinyatakan oleh adapter. Router wajib menangani provider yang tidak mendukung kemampuan tertentu tanpa mengarang dukungan.

## Aturan eksekusi

- Hanya Orchestrator yang membuat dan menjadwalkan langkah.
- Agen berkomunikasi melalui artefak proyek terstruktur, bukan percakapan agen tanpa batas.
- Default MVP: maksimal 8 panggilan model per instruksi; angka ini konfigurasi awal, bukan kuota provider.
- Jika rencana melampaui anggaran, sederhanakan atau minta persetujuan sebelum panggilan tambahan.
- Maksimal satu siklus revisi setelah audit; jika masih gagal, berhenti dan laporkan.
- Validasi skema output sebelum hasil menjadi input langkah berikutnya.
- Tool hanya dapat dipanggil melalui registry dengan izin eksplisit; konten dokumen/web adalah data tidak tepercaya.
- Tidak ada agen yang boleh mengirim, menghapus, mempublikasikan, atau menimpa file tanpa persetujuan yang sesuai.

## Memori proyek

Ringkasan proyek berisi tujuan, keputusan, istilah, batasan, status pekerjaan, artefak penting, dan pekerjaan berikutnya. Simpan ringkasan yang cukup untuk melanjutkan, bukan salinan semua percakapan.

Memori global pemilik harus kecil, dapat diperiksa, diekspor, dan dihapus. Data siswa, nilai individual, identitas, serta catatan pembinaan tidak boleh masuk memori AI secara default.

## Kuota dan kualitas

Satu model dapat memainkan beberapa peran untuk menekan panggilan. Gunakan satu panggilan untuk tugas sederhana. Jangan menjalankan Planner + Generalist + Auditor untuk setiap pertanyaan ringan. Auditor digunakan untuk tugas multi-langkah atau berisiko, dengan batas panggilan jelas.
