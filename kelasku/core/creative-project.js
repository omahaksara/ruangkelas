export const CREATIVE_SCHEMA_VERSION = 1;
const id = () => globalThis.crypto?.randomUUID?.() || "scene-" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const text = (value, max = 4000) => String(value ?? "").trim().slice(0, max);
export function createCreativeProject(input = {}) {
  const now = new Date().toISOString();
  return {
    schemaVersion: CREATIVE_SCHEMA_VERSION,
    projectId: id(),
    title: text(input.title, 120) || "Proyek kreatif baru",
    createdAt: now,
    updatedAt: now,
    brief: { idea: text(input.idea), audience: "", objective: "", platform: "TikTok / Reels / Shorts", durationSeconds: 45, aspectRatio: "9:16", tone: "Hangat dan bercerita", visualDirection: "", callToAction: "" },
    script: { hook: "", narration: "", closing: "", notes: "" },
    audio: { soundNotes: "" },
    scenes: [],
    assets: [],
    approvals: [],
    provenance: { generator: "Kelasku Creative Studio", executionMode: "manual", externalServicesUsed: [] }
  };
}
export function validateCreativeProject(value) {
  if (!value || typeof value !== "object" || value.schemaVersion !== CREATIVE_SCHEMA_VERSION) throw new Error("Versi proyek tidak didukung.");
  if (!value.projectId || typeof value.projectId !== "string") throw new Error("ID proyek tidak valid.");
  if (!value.brief || !value.script || !Array.isArray(value.scenes) || !Array.isArray(value.assets)) throw new Error("Struktur proyek tidak lengkap.");
  const ids = new Set();
  for (const scene of value.scenes) {
    if (!scene || typeof scene.id !== "string" || ids.has(scene.id)) throw new Error("ID adegan kosong atau duplikat.");
    ids.add(scene.id);
    if (!Number.isFinite(scene.durationSeconds) || scene.durationSeconds <= 0 || scene.durationSeconds > 600) throw new Error("Durasi adegan tidak valid.");
    for (const key of ["narration", "visualDescription", "onScreenText"]) if (typeof scene[key] !== "string") throw new Error("Data adegan tidak valid: " + key);
  }
  return value;
}
export function makeScene(input = {}, index = 0) {
  return { id: id(), order: index + 1, durationSeconds: 5, narration: text(input.narration, 1200), visualMode: "illustration", visualDescription: "", onScreenText: "", motion: "slow-zoom", transition: "cut", audioCue: "" };
}
export function scriptToScenes(script) {
  const paragraphs = text(script, 12000).split(/\n{2,}|(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9“])/u).map(x => x.trim()).filter(Boolean);
  return paragraphs.map((narration, index) => makeScene({ narration }, index));
}
