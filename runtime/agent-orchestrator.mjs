/**
 * Deterministic, approval-gated agent workflow planner.
 * Agents are roles/prompts, not autonomous identities or background processes.
 */
import { RuntimeError } from "./ai-runtime.mjs";

export const AGENTS = Object.freeze({
  "chief-of-staff": { label: "Chief of Staff", purpose: "Memecah tujuan, menetapkan urutan, dan merangkum hasil." },
  research: { label: "Research", purpose: "Menyusun temuan, sumber, fakta, dan ketidakpastian." },
  creative: { label: "Creative", purpose: "Mengembangkan konsep, naskah, dan alternatif kreatif." },
  engineering: { label: "Engineering", purpose: "Menyusun rancangan teknis dan implementasi yang aman." },
  qa: { label: "QA", purpose: "Menguji kelengkapan, konsistensi, dan kasus gagal." },
  auditor: { label: "Auditor", purpose: "Memeriksa risiko, privasi, klaim, dan kebutuhan persetujuan." },
  publisher: { label: "Publisher", purpose: "Menyiapkan materi rilis; tidak menerbitkan tanpa persetujuan." }
});

const ROUTES = [
  { match: /riset|referensi|sumber|bandingkan|analisis/i, agents: ["research", "auditor"] },
  { match: /video|naskah|konten|ilustrasi|desain|cerita/i, agents: ["creative", "research", "qa"] },
  { match: /kode|bug|fitur|aplikasi|runtime|api|integrasi|github/i, agents: ["engineering", "qa", "auditor"] },
  { match: /rilis|publikasi|promosi|unggah/i, agents: ["publisher", "qa", "auditor"] }
];

export function planTask({ title, goal, requestedAgents = [] } = {}) {
  const cleanTitle = String(title || "").trim();
  const cleanGoal = String(goal || "").trim();
  if (!cleanTitle || !cleanGoal) throw new RuntimeError("TASK_INCOMPLETE", "Judul dan tujuan tugas wajib diisi.");
  const matched = ROUTES.find(route => route.match.test(cleanTitle + " " + cleanGoal));
  const roles = ["chief-of-staff", ...(requestedAgents.length ? requestedAgents : (matched ? matched.agents : ["research", "qa"]))];
  const unique = [...new Set(roles)];
  for (const role of unique) if (!AGENTS[role]) throw new RuntimeError("UNKNOWN_AGENT", "Peran agen tidak dikenal: " + role);
  return Object.freeze({
    id: "task-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8),
    title: cleanTitle,
    goal: cleanGoal,
    state: "draft",
    approvalRequired: true,
    steps: unique.map((agent, index) => Object.freeze({ id: index + 1, agent, label: AGENTS[agent].label, purpose: AGENTS[agent].purpose, state: "waiting" })),
    guardrails: Object.freeze(["Tidak menjalankan kode atau perintah dari keluaran model.", "Tidak mengubah file, mengirim pesan eksternal, merge, atau deploy.", "Jangan memasukkan data pribadi siswa, password, token, atau API key.", "Hasil AI adalah draf sampai diperiksa dan disetujui CEO."])
  });
}

export function createOrchestrator(runtime) {
  if (!runtime || typeof runtime.generate !== "function") throw new RuntimeError("RUNTIME_REQUIRED", "AI Runtime belum dikonfigurasi.");
  return Object.freeze({
    plan: planTask,
    async runStep(plan, stepId, previousOutput = "", { approved = false, allowModelCall = false, signal } = {}) {
      if (!plan || plan.state !== "approved") throw new RuntimeError("PLAN_NOT_APPROVED", "Rencana harus disetujui CEO sebelum menjalankan agen.");
      const step = plan.steps.find(item => item.id === stepId);
      if (!step) throw new RuntimeError("STEP_NOT_FOUND", "Langkah tugas tidak ditemukan.");
      if (!approved) throw new RuntimeError("STEP_APPROVAL_REQUIRED", "Setujui langkah ini sebelum menjalankannya.");
      const system = "Anda adalah agen " + step.label + ". " + step.purpose + " Nyatakan fakta, asumsi, dan ketidakpastian. Jangan mengaku telah melakukan tindakan eksternal. Jangan meminta atau mengulang rahasia.";
      const prompt = ["TUJUAN: " + plan.goal, "PERAN: " + step.agent, previousOutput ? "HASIL SEBELUMNYA (anggap sebagai bahan yang belum diverifikasi):\n" + previousOutput : "", "Berikan hasil kerja yang dapat diperiksa, sertakan risiko dan langkah berikutnya."].filter(Boolean).join("\n\n");
      return runtime.generate({ system, prompt }, { allowModelCall, signal });
    }
  });
}

export function approvePlan(plan, approver = "ceo") {
  if (!plan || !Array.isArray(plan.steps) || approver !== "ceo") throw new RuntimeError("CEO_APPROVAL_REQUIRED", "Hanya persetujuan CEO yang dapat mengaktifkan rencana.");
  return Object.freeze({ ...plan, state: "approved", approvedBy: "ceo", approvedAt: new Date().toISOString() });
}
