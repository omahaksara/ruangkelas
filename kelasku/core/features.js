export const FEATURE_SETTINGS_KEY = "kelasku-feature-settings-v1";

export const FEATURE_GROUPS = [
  { id:"ai", title:"AI & Penulisan" },
  { id:"video", title:"Produksi Video" },
  { id:"creative", title:"Creative & Media Studio" },
  { id:"voice", title:"Suara & Audio" },
  { id:"image", title:"Gambar & Ilustrasi" },
  { id:"documents", title:"Dokumen & PDF" },
  { id:"research", title:"Riset & Web" },
  { id:"automation", title:"Otomasi Lokal" }
];

export const FEATURE_REGISTRY = [
  { id:"ai.remoteCommand", group:"ai", title:"Perintah AI melalui Worker", description:"Mengirim instruksi ke provider AI yang dikonfigurasi.", enabled:false, availability:"needs-connection", mode:"connected-provider", privacy:"external" },
  { id:"ai.localTemplates", group:"ai", title:"Template kerja lokal", description:"Menyusun kerangka tugas tanpa memanggil model AI.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"video.editor", group:"video", title:"Video Studio", description:"Editor video browser, overlay, subtitle, dan proyek lokal.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"creative.projectWorkbench", group:"creative", title:"Creative Studio — Brief & Naskah", description:"Editor brief, naskah, dan proyek kreatif lokal.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"creative.storyboardBuilder", group:"creative", title:"Pembuat storyboard", description:"Membagi naskah menjadi adegan yang dapat diedit.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"video.autoTranscription", group:"video", title:"Transkripsi otomatis Whisper", description:"Eksperimental; memerlukan unduhan model dan perangkat memadai.", enabled:false, availability:"experimental", mode:"browser-local", privacy:"local" },
  { id:"video.exportWebM", group:"video", title:"Ekspor video WebM", description:"Ekspor browser melalui Canvas dan MediaRecorder.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"video.exportMP4", group:"video", title:"Ekspor video MP4", description:"Belum ada engine MP4 yang terpasang.", enabled:false, availability:"not-installed", mode:"local-worker", privacy:"local" },
  { id:"voice.arboWebStudio", group:"voice", title:"ArboTTS Web Studio (eksternal)", description:"Membuka studio TTS client-side; hasil WAV diimpor manual ke Asset Library.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"voice.arboBrowser", group:"voice", title:"ArboTTS browser terintegrasi", description:"Integrasi model langsung di Kelasku belum dipasang.", enabled:false, availability:"model-missing", mode:"browser-local", privacy:"local" },
  { id:"voice.larasLocal", group:"voice", title:"Laras TTS lokal", description:"Memerlukan worker lokal dan model suara.", enabled:false, availability:"not-installed", mode:"local-worker", privacy:"local" },
  { id:"voice.manualImport", group:"voice", title:"Impor WAV narator / audio", description:"Impor hasil TTS atau rekaman sendiri ke Asset Library dan Video Studio.", enabled:true, availability:"available", mode:"manual", privacy:"local" },
  { id:"audio.mixer", group:"voice", title:"Audio Mixer Video Studio", description:"Satu track musik latar dan satu track voice-over, sinkron dan tercampur saat ekspor WebM.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"image.uploadAssets", group:"image", title:"Perpustakaan aset media", description:"Impor dan simpan gambar, audio, serta video di IndexedDB lokal.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"image.svgIllustrations", group:"image", title:"Ilustrasi SVG bawaan", description:"Membuat ilustrasi SVG orisinal dari template bawaan, tanpa layanan eksternal.", enabled:true, availability:"available", mode:"browser-local", privacy:"local" },
  { id:"image.localGeneration", group:"image", title:"Generasi gambar lokal", description:"Model generatif belum dipasang.", enabled:false, availability:"model-missing", mode:"browser-local", privacy:"local" },
  { id:"documents.pdfTools", group:"documents", title:"Peralatan PDF", description:"Modul PDF belum terhubung ke pusat kendali.", enabled:false, availability:"not-installed", mode:"browser-local", privacy:"local" },
  { id:"research.webSearch", group:"research", title:"Riset web", description:"Memerlukan konektor pencarian yang terhubung.", enabled:false, availability:"needs-connection", mode:"connected-provider", privacy:"external" },
  { id:"automation.localFFmpeg", group:"automation", title:"Worker FFmpeg lokal", description:"Memerlukan FFmpeg dan worker lokal aktif.", enabled:false, availability:"not-installed", mode:"local-worker", privacy:"local" }
];

const PRESETS = {
  minimal: ["ai.localTemplates","video.editor","video.exportWebM","creative.projectWorkbench","creative.storyboardBuilder","audio.mixer","voice.manualImport","image.uploadAssets"],
  "local-only": ["ai.localTemplates","video.editor","video.exportWebM","creative.projectWorkbench","creative.storyboardBuilder","audio.mixer","voice.manualImport","image.uploadAssets","image.svgIllustrations"],
  balanced: ["ai.localTemplates","video.editor","video.exportWebM","creative.projectWorkbench","creative.storyboardBuilder","audio.mixer","voice.manualImport","image.uploadAssets","image.svgIllustrations","video.autoTranscription"],
  full: FEATURE_REGISTRY.map(item => item.id)
};

export function readFeatureSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(FEATURE_SETTINGS_KEY) || "{}");
    return {
      schemaVersion: 1,
      mode: ["manual","hybrid","auto"].includes(value.mode) ? value.mode : "hybrid",
      preset: typeof value.preset === "string" ? value.preset : "local-only",
      enabled: value.enabled && typeof value.enabled === "object" ? value.enabled : {}
    };
  } catch {
    return { schemaVersion:1, mode:"hybrid", preset:"local-only", enabled:{} };
  }
}

export function writeFeatureSettings(settings) {
  const safe = {
    schemaVersion:1,
    mode:["manual","hybrid","auto"].includes(settings.mode) ? settings.mode : "hybrid",
    preset:PRESETS[settings.preset] ? settings.preset : "custom",
    enabled:Object.fromEntries(FEATURE_REGISTRY.map(item => [item.id, Boolean(settings.enabled?.[item.id] ?? item.enabled)]))
  };
  localStorage.setItem(FEATURE_SETTINGS_KEY, JSON.stringify(safe));
  return safe;
}

export function isFeatureEnabled(id) {
  const feature = FEATURE_REGISTRY.find(item => item.id === id);
  if (!feature || feature.availability !== "available" && feature.availability !== "experimental" && feature.availability !== "needs-connection") return false;
  const settings = readFeatureSettings();
  return Boolean(settings.enabled[id] ?? feature.enabled);
}

export function setFeatureEnabled(id, enabled) {
  const feature = FEATURE_REGISTRY.find(item => item.id === id);
  if (!feature) throw new Error("Fitur tidak dikenal.");
  if (enabled && ["not-installed","model-missing","unsupported"].includes(feature.availability)) {
    throw new Error("Fitur ini belum memiliki mesin atau model yang diperlukan.");
  }
  const settings = readFeatureSettings();
  settings.enabled[id] = Boolean(enabled);
  settings.preset = "custom";
  return writeFeatureSettings(settings);
}

export function applyFeaturePreset(preset) {
  if (!PRESETS[preset]) throw new Error("Preset tidak dikenal.");
  const enabled = {};
  for (const feature of FEATURE_REGISTRY) {
    enabled[feature.id] = PRESETS[preset].includes(feature.id)
      && !["not-installed","model-missing","unsupported"].includes(feature.availability);
  }
  return writeFeatureSettings({ ...readFeatureSettings(), preset, enabled });
}
