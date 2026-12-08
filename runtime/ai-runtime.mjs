/**
 * Omah Aksara AI Runtime — browser-safe provider gateway.
 * Default provider is manual handoff. Ollama is opt-in and local-only.
 * No API keys, remote secrets, tool execution, or student-record uploads.
 */
export class RuntimeError extends Error {
  constructor(code, message) { super(message); this.name = "RuntimeError"; this.code = code; }
}

const DEFAULT_TIMEOUT_MS = 60000;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function validateLocalEndpoint(value) {
  let url;
  try { url = new URL(value); } catch { throw new RuntimeError("INVALID_ENDPOINT", "Alamat Ollama tidak valid."); }
  if (url.protocol !== "http:" || !LOCAL_HOSTS.has(url.hostname)) {
    throw new RuntimeError("LOCAL_ONLY", "Runtime browser hanya mengizinkan Ollama pada localhost. Jangan kirim alamat IP/token server ke halaman publik.");
  }
  return url.origin;
}

export class ManualProvider {
  constructor() { this.id = "manual"; this.label = "Salin prompt manual"; }
  async generate({ system, prompt }) {
    return { provider: this.id, text: [system, prompt].filter(Boolean).join("\n\n"), mode: "handoff" };
  }
}

export class OllamaProvider {
  constructor({ endpoint = "http://127.0.0.1:11434", model, timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = globalThis.fetch } = {}) {
    this.id = "ollama";
    this.label = "Ollama lokal";
    this.endpoint = validateLocalEndpoint(endpoint);
    this.model = String(model || "").trim();
    this.timeoutMs = Math.max(1000, Math.min(Number(timeoutMs) || DEFAULT_TIMEOUT_MS, 180000));
    this.fetchImpl = fetchImpl;
    if (!this.model) throw new RuntimeError("MODEL_REQUIRED", "Pilih nama model Ollama terlebih dahulu.");
    if (typeof this.fetchImpl !== "function") throw new RuntimeError("FETCH_UNAVAILABLE", "Browser ini tidak mendukung fetch.");
  }
  async generate({ system, prompt, signal }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    if (signal) signal.addEventListener("abort", () => controller.abort(), { once: true });
    try {
      const response = await this.fetchImpl(this.endpoint + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ model: this.model, stream: false, messages: [
          ...(system ? [{ role: "system", content: system }] : []),
          { role: "user", content: prompt }
        ], options: { temperature: 0.3 } })
      });
      if (!response.ok) throw new RuntimeError("PROVIDER_HTTP", "Ollama merespons HTTP " + response.status + ".");
      const payload = await response.json();
      const text = payload && payload.message && payload.message.content;
      if (typeof text !== "string" || !text.trim()) throw new RuntimeError("EMPTY_OUTPUT", "Model tidak mengembalikan teks.");
      return { provider: this.id, model: this.model, text: text.trim(), mode: "generated" };
    } catch (error) {
      if (error && error.name === "AbortError") throw new RuntimeError("TIMEOUT", "Permintaan model dihentikan karena timeout atau dibatalkan.");
      if (error instanceof RuntimeError) throw error;
      throw new RuntimeError("PROVIDER_UNAVAILABLE", "Ollama tidak dapat dihubungi. Pastikan Ollama aktif dan izin CORS browser telah diatur.");
    } finally { clearTimeout(timer); }
  }
}

export function createAIRuntime({ provider = "manual", ollama = {} } = {}) {
  const providers = new Map([["manual", new ManualProvider()]]);
  if (provider === "ollama") providers.set("ollama", new OllamaProvider(ollama));
  const active = providers.get(provider);
  if (!active) throw new RuntimeError("PROVIDER_NOT_REGISTERED", "Provider belum terdaftar: " + provider);
  return Object.freeze({
    providerId: active.id,
    capabilities: Object.freeze({ textGeneration: true, localOnly: active.id === "ollama", manualHandoff: active.id === "manual", toolExecution: false }),
    async generate(input, options = {}) {
      if (!input || typeof input.prompt !== "string" || !input.prompt.trim()) throw new RuntimeError("PROMPT_REQUIRED", "Prompt tidak boleh kosong.");
      if (active.id !== "manual" && options.allowModelCall !== true) throw new RuntimeError("CONSENT_REQUIRED", "Panggilan model memerlukan persetujuan eksplisit pada permintaan ini.");
      return active.generate({ system: String(input.system || ""), prompt: input.prompt.trim(), signal: options.signal });
    }
  });
}
