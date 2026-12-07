export function normalizeRepositoryUrl(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return null;
  let url;
  try { url = new URL(raw); }
  catch { throw new Error("Tautan repo harus berupa URL GitHub yang valid."); }
  if (url.protocol !== "https:" || url.hostname !== "github.com" || url.username || url.password || url.search || url.hash) {
    throw new Error("Untuk saat ini, tautkan repo melalui URL https://github.com/pemilik/nama-repo.");
  }
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length !== 2 || !parts.every(part => /^[A-Za-z0-9_.-]+$/.test(part)) || parts[0] === "." || parts[1] === ".") {
    throw new Error("URL repo harus menunjuk langsung ke halaman utama satu repository GitHub.");
  }
  return `https://github.com/${parts[0]}/${parts[1].replace(/\.git$/i, "")}`;
}
