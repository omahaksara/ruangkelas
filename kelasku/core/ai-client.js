let idToken = null;
let googleScriptPromise = null;
let activeClientId = null;
export function validateWorkerEndpoint(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("Alamat Worker harus berupa URL HTTPS yang valid."); }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || (url.pathname !== "/" && url.pathname !== "")) throw new Error("Gunakan URL dasar Worker HTTPS tanpa path, query, atau kredensial.");
  return url.origin;
}
function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true; script.defer = true;
      script.onload = () => window.google?.accounts?.id ? resolve() : reject(new Error("Google Identity Services tidak tersedia."));
      script.onerror = () => reject(new Error("Gagal memuat layanan login Google."));
      document.head.append(script);
    });
  }
  return googleScriptPromise;
}
export async function mountGoogleSignIn({ clientId, container, onCredential }) {
  if (typeof clientId !== "string" || !clientId.endsWith(".apps.googleusercontent.com")) throw new Error("Google Client ID tidak valid.");
  if (!container || typeof onCredential !== "function") throw new Error("Komponen login belum siap.");
  await loadGoogleIdentity();
  if (activeClientId !== clientId) {
    clearGoogleCredential(); activeClientId = clientId;
    window.google.accounts.id.initialize({ client_id: clientId, callback: response => {
      if (!response?.credential || typeof response.credential !== "string") return;
      idToken = response.credential; onCredential();
    }, auto_select: false, cancel_on_tap_outside: true });
  }
  container.replaceChildren();
  window.google.accounts.id.renderButton(container, { theme: "outline", size: "large", text: "signin_with", shape: "rectangular", width: 250 });
}
export function clearGoogleCredential() {
  idToken = null;
  if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
}
export function hasGoogleCredential() { return typeof idToken === "string" && idToken.length > 0; }
export async function callAI({ endpoint, task, messages, maxOutputTokens = 2048 }) {
  if (!hasGoogleCredential()) throw new Error("Login Google pemilik belum aktif.");
  const base = validateWorkerEndpoint(endpoint);
  const response = await fetch(base + "/v1/ai/generate", {
    method: "POST", mode: "cors", credentials: "omit", cache: "no-store", redirect: "error",
    headers: { "content-type": "application/json", "authorization": "Bearer " + idToken },
    body: JSON.stringify({ requestId: crypto.randomUUID(), task, messages, maxOutputTokens, providerPolicy: { allowPaid: false, allowedProviders: ["cloudflare-workers-ai"] } })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Gateway AI menolak permintaan (HTTP " + response.status + ").");
  if (typeof data.output !== "string") throw new Error("Respons AI tidak memiliki output teks yang valid.");
  return data;
}


export async function callOmahaksaraEducation({ endpoint, prompt, subject }) {
  if (!hasGoogleCredential()) throw new Error("Login Google pemilik belum aktif.");
  const base = validateWorkerEndpoint(endpoint);
  const response = await fetch(base + "/v1/education/generate", {
    method: "POST", mode: "cors", credentials: "omit", cache: "no-store", redirect: "error",
    headers: { "content-type": "application/json", "authorization": "Bearer " + idToken },
    body: JSON.stringify({ prompt, subject })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "AI Omahaksara menolak permintaan (HTTP " + response.status + ").");
  if (typeof data.output !== "string" || !data.output.trim()) throw new Error("Respons AI Omahaksara kosong.");
  return data;
}
