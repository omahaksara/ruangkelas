const CACHE_NAME = "kelasku-shell-v26";
const SHELL_FILES = ["./", "./index.html", "./styles.css", "./app.js", "./storage.js", "./core/studios.js", "./core/projects.js", "./core/contracts.js", "./core/approvals.js", "./core/ai-runtime.js", "./core/ai-client.js", "./core/agents.js", "./core/agent-protocol.js", "./core/skills.js", "./core/orchestration.js", "./core/features.js", "./core/creative-project.js", "./core/creative-assets.js", "./core/creative-illustrations.js", "./creative-studio.html", "./creative-studio.css", "./creative-studio.js", "./video-studio.html", "./video-studio.css", "./video-studio.js", "./agent-commons.html", "./agent-commons.css", "./agent-commons.js", "./admin-kelas6.html", "./admin-kelas6.css", "./admin-kelas6.js", "./ai-modul-kelas6.html", "./manifest.json", "./icon.svg"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("kelasku-shell-") && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const shellUrls = new Set(SHELL_FILES.map(path => new URL(path, self.registration.scope).href));
  if (!shellUrls.has(url.href)) return;

  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && response.type === "basic") {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});