import { getAll, putRecord, deleteRecord, addActivity, replaceAll, setCurrentProject, STORE_NAMES } from "./storage.js";
import { normalizeRepositoryUrl } from "./core/projects.js";
import { transitionJob } from "./core/contracts.js";
import { transitionApproval, validateApprovalRequest } from "./core/approvals.js";
import { STUDIOS, getStudio } from "./core/studios.js";
import { createTaskPlan, runTaskPlan } from "./core/ai-runtime.js";
import { mountGoogleSignIn, clearGoogleCredential, callAI, hasGoogleCredential, validateWorkerEndpoint } from "./core/ai-client.js";
import { BUILTIN_AGENTS } from "./core/agents.js";
import { assignWork, createWorkRun, transitionRun, setRunStep } from "./core/orchestration.js";
import { FEATURE_REGISTRY, FEATURE_GROUPS, readFeatureSettings, writeFeatureSettings, setFeatureEnabled, applyFeaturePreset, isFeatureEnabled } from "./core/features.js";

const $ = (selector) => document.querySelector(selector);
const state = { projects: [], jobs: [], memory: [], artifacts: [], approvals: [], activity: [], deferredInstall: null, aiBusy: false };
const settingsKey = "kelasku-settings-v1";
let toastTimer;

function notify(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
}

function safeDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Waktu tidak diketahui" : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

async function refresh() {
  state.projects = await getAll("projects");
  state.jobs = await getAll("jobs");
  state.memory = await getAll("memory");
  state.artifacts = await getAll("artifacts");
  state.approvals = await getAll("approvals");
  state.activity = await getAll("activity");
  render();
}

function render() {
  const projects = [...state.projects].sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
  $("#projectList").innerHTML = projects.map(project => `
    <article class="project-card ${project.isCurrent ? "is-current" : ""}">
      <div class="project-card-main">
        <div class="project-title-row"><strong>${escapeHTML(project.title)}</strong>${project.isCurrent ? '<span class="current-project-tag">AKTIF</span>' : ""}</div>
        <small>${escapeHTML(project.goal || "Belum ada keterangan")} · Diperbarui ${safeDate(project.updatedAt)}</small>
        ${project.repositoryUrl ? `<a class="project-repo-link" href="${escapeHTML(project.repositoryUrl)}" target="_blank" rel="noopener noreferrer">↗ Buka repository GitHub</a>` : '<span class="project-repo-empty">Repository belum ditautkan</span>'}
      </div>
      <button type="button" data-project="${escapeHTML(project.id)}" aria-label="Pilih proyek ${escapeHTML(project.title)}" ${project.isCurrent ? "disabled" : ""}>${project.isCurrent ? "Sedang aktif" : "Jadikan aktif ↗"}</button>
    </article>`).join("");
  $("#emptyProjects").hidden = projects.length > 0;
  $("#projectTotal").textContent = String(projects.length);
  $("#jobTotal").textContent = String(state.jobs.length);
  $("#queuedTotal").textContent = String(state.jobs.filter(job => job.status === "queued").length);
  renderTeam();
  renderFeatureCenter();

  const jobs = [...state.jobs].sort((a,b) => Number(b.status === "queued") - Number(a.status === "queued") || b.createdAt.localeCompare(a.createdAt)).slice(0,12);
  $("#jobList").innerHTML = jobs.map(job => {
    const actions = job.status === "draft"
      ? `<button type="button" data-job-id="${escapeHTML(job.id)}" data-job-action="queue">Masukkan antrean</button><button type="button" data-job-id="${escapeHTML(job.id)}" data-job-action="cancel">Batalkan</button>`
      : job.status === "queued"
        ? `<button type="button" data-job-id="${escapeHTML(job.id)}" data-job-action="cancel">Batalkan</button>`
        : job.status === "paused"
          ? `<button type="button" data-job-id="${escapeHTML(job.id)}" data-job-action="resume">Lanjutkan antrean</button><button type="button" data-job-id="${escapeHTML(job.id)}" data-job-action="cancel">Batalkan</button>`
          : job.status === "failed"
            ? `<button type="button" data-job-id="${escapeHTML(job.id)}" data-job-action="retry">Ulangi antrean</button>`
            : "";
    return `
    <article class="job-item">
      <div class="job-top"><strong>${escapeHTML(job.title)}</strong><span class="job-state">${escapeHTML(job.statusLabel)}</span></div>
      <p>${escapeHTML(job.instruction)}</p>
      ${job.assignment ? '<div class="job-assignment"><span>PIC</span><strong>'+escapeHTML(job.assignment.agentName)+'</strong><span>· Review '+escapeHTML(job.assignment.reviewerName)+'</span></div>' : ""}
      ${job.run ? '<div class="run-progress"><span class="run-state">'+escapeHTML(job.run.status.toUpperCase())+'</span>'+job.run.steps.map(step=>'<span class="run-step '+escapeHTML(step.status)+'">'+escapeHTML(step.label)+'</span>').join("")+'</div>' : ""}
      ${job.output ? `<details class="job-output"><summary>Lihat hasil AI</summary><p>${escapeHTML(job.output)}</p></details>` : ""}
      <div class="job-meta">${escapeHTML(job.projectTitle || "Tanpa proyek")} · ${escapeHTML(job.studioTitle || "Studio belum dipilih")} · ${safeDate(job.createdAt)}</div>
      ${actions ? `<div class="job-actions">${actions}</div>` : ""}
    </article>`;
  }).join("");
  $("#emptyJobs").hidden = jobs.length > 0;
  renderStudios();
  renderProjectLibrary();
  renderApprovalCenter();
  renderActivityTimeline();
}


function featureStatus(feature, enabled) {
  if (["not-installed","model-missing","unsupported"].includes(feature.availability)) return "Belum tersedia";
  if (feature.availability === "experimental") return "Eksperimental · uji perangkat";
  if (feature.availability === "needs-connection") return enabled ? "Aktif · perlu koneksi" : "Perlu koneksi";
  return enabled ? "Aktif · lokal" : "Nonaktif";
}
function renderFeatureCenter() {
  const settings = readFeatureSettings();
  const search = ($("#featureSearch")?.value || "").trim().toLocaleLowerCase("id");
  const filter = $("#featureFilter")?.value || "all";
  const enabledCount = FEATURE_REGISTRY.filter(item => isFeatureEnabled(item.id)).length;
  $("#featureEnabledCount").textContent = enabledCount + " dari " + FEATURE_REGISTRY.length + " fitur diizinkan";
  $("#featureQuotaSummary").textContent = "Kuota provider: tidak diketahui · tidak ada kuota yang diasumsikan";
  $("#workMode").value = settings.mode;
  $("#featurePreset").value = settings.preset === "custom" ? "" : settings.preset;
  $("#featureGroups").innerHTML = FEATURE_GROUPS.map(group => {
    const items = FEATURE_REGISTRY.filter(item => item.group === group.id).filter(item => {
      const enabled = isFeatureEnabled(item.id);
      if (search && !(item.title + " " + item.description).toLocaleLowerCase("id").includes(search)) return false;
      if (filter === "active" && !enabled) return false;
      if (filter === "off" && enabled) return false;
      if (filter === "unavailable" && !["not-installed","model-missing","unsupported","needs-connection"].includes(item.availability)) return false;
      if (filter === "experimental" && item.availability !== "experimental") return false;
      return true;
    });
    if (!items.length) return "";
    return '<section class="feature-group"><h3>'+escapeHTML(group.title)+'</h3><div class="feature-list">'+items.map(item => {
      const enabled = isFeatureEnabled(item.id);
      const locked = ["not-installed","model-missing","unsupported"].includes(item.availability);
      return '<article class="feature-row"><div class="feature-copy"><strong>'+escapeHTML(item.title)+'</strong><p>'+escapeHTML(item.description)+'</p><small>'+escapeHTML(featureStatus(item,enabled))+' · '+(item.privacy === "external" ? "Pemrosesan eksternal" : "Data tetap lokal")+'</small></div><label class="feature-switch"><span class="sr-only">Aktifkan '+escapeHTML(item.title)+'</span><input type="checkbox" data-feature-toggle="'+escapeHTML(item.id)+'" '+(enabled?"checked":"")+' '+(locked?"disabled":"")+'><i></i></label></article>';
    }).join("")+'</div></section>';
  }).join("") || '<p class="empty-state">Tidak ada fitur yang cocok dengan filter.</p>';
  const notes = {
    manual:"Mode Manual: kamu memilih dan menjalankan setiap langkah. Tidak ada pekerjaan yang berjalan otomatis di latar belakang.",
    hybrid:"Mode Hybrid: kamu memulai pekerjaan, lalu mengambil alih atau mengoreksi hasil. Fitur lokal yang aktif tetap bisa digunakan.",
    auto:"Mode Otomatis: preferensi alur otomatis tersimpan. Eksekusi berantai penuh dan worker persisten belum tersedia; Kelasku tidak akan berpura-pura menjalankannya."
  };
  $("#featureModeNote").textContent = notes[settings.mode];
}
function updateFeatureMode(mode) {
  const settings = readFeatureSettings();
  writeFeatureSettings({ ...settings, mode });
  renderFeatureCenter();
}

function renderTeam() {
  const queued = state.jobs.filter(job => ["queued","planning","running","reviewing"].includes(job.status)).length;
  $("#teamJobTotal").textContent = String(state.jobs.length); $("#teamQueueTotal").textContent = String(queued);
  $("#teamAgentTotal").textContent = String(BUILTIN_AGENTS.length); $("#teamDivisionTotal").textContent = String(STUDIOS.length);
  const labels = {"agent.education":"PENDIDIKAN","agent.research":"RISET","agent.editor":"EDITORIAL","agent.engineering":"TEKNOLOGI","agent.business":"OPERASIONAL","agent.librarian":"ARSIP","agent.auditor":"AUDIT"};
  const icons = {"agent.education":"EDU","agent.research":"R&D","agent.editor":"EDIT","agent.engineering":"DEV","agent.business":"OPS","agent.librarian":"LIB","agent.auditor":"QA"};
  $("#agentRoster").innerHTML = BUILTIN_AGENTS.filter(agent=>agent.id!=="agent.ceo").map(agent=>
    '<article class="agent-card"><div class="agent-card-top"><span class="agent-avatar">'+(icons[agent.id]||"AI")+'</span><span class="agent-status">TERDAFTAR</span></div><small>'+(labels[agent.id]||"DIVISI")+'</small><strong>'+escapeHTML(agent.name)+'</strong><p>'+escapeHTML(agent.title)+'</p><span class="agent-skill-count">'+agent.skillIds.length+' skill · '+escapeHTML(agent.permissionProfile.replaceAll("_"," "))+'</span></article>').join("");
}
function renderProjectLibrary() {
  const project = state.projects.find(item => item.isCurrent === true);
  const heading = $("#libraryProject");
  heading.textContent = project ? "Konteks: " + project.title : "Pilih proyek aktif terlebih dahulu";
  $("#memoryForm").querySelectorAll("input,textarea,select,button[type=submit]").forEach(node => { node.disabled = !project; });
  $("#artifactForm").querySelectorAll("input,textarea,select,button[type=submit]").forEach(node => { node.disabled = !project; });
  const memories = state.memory.filter(item => item.projectId === project?.id).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
  const artifacts = state.artifacts.filter(item => item.projectId === project?.id).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
  $("#memoryList").innerHTML = memories.map(item => `
    <article class="library-item"><div class="library-item-top"><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.kindLabel)}</span></div><p>${escapeHTML(item.content)}</p><small>${safeDate(item.updatedAt)}</small><button type="button" data-edit-memory="${escapeHTML(item.id)}">Ubah</button><button type="button" data-delete-memory="${escapeHTML(item.id)}">Hapus catatan</button></article>`).join("");
  $("#artifactList").innerHTML = artifacts.map(item => `
    <article class="library-item"><div class="library-item-top"><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.typeLabel)}</span></div><p>${escapeHTML(item.content)}</p>${item.sourceUrl ? `<a href="${escapeHTML(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Buka sumber ↗</a>` : ""}<small>${safeDate(item.updatedAt)}</small><button type="button" data-edit-artifact="${escapeHTML(item.id)}">Ubah</button><button type="button" data-delete-artifact="${escapeHTML(item.id)}">Hapus artefak</button></article>`).join("");
  $("#emptyMemory").hidden = memories.length > 0;
  $("#emptyArtifacts").hidden = artifacts.length > 0;
}

async function saveProjectRecord(storeName, title, content, kind, sourceUrl = null, existingId = null) {
  const project = state.projects.find(item => item.isCurrent === true);
  if (!project) throw new Error("Pilih proyek aktif sebelum menyimpan catatan atau artefak.");
  const existing = existingId ? state[storeName].find(item => item.id === existingId && item.projectId === project.id) : null;
  if (existingId && !existing) throw new Error("Catatan tidak ditemukan pada proyek aktif.");
  const now = new Date().toISOString();
  const record = {
    ...(existing || {}), id: existing?.id || crypto.randomUUID(), schemaVersion: 1,
    projectId: project.id, projectTitle: project.title, title, content,
    createdAt: existing?.createdAt || now, updatedAt: now,
    ...(storeName === "memory" ? { kind, kindLabel: kind === "decision" ? "KEPUTUSAN" : kind === "reference" ? "REFERENSI" : "CATATAN" } : { type: kind, typeLabel: kind === "document" ? "DOKUMEN" : kind === "link" ? "TAUTAN" : "HASIL KERJA", sourceUrl })
  };
  await putRecord(storeName, record);
  const action = storeName === "memory" ? (existing ? "memory.updated" : "memory.saved") : (existing ? "artifact.updated" : "artifact.saved");
  await addActivity(action, record.title, project.id);
  await refresh();
  notify(existing ? "Perubahan disimpan." : storeName === "memory" ? "Ingatan proyek disimpan." : "Artefak proyek disimpan.");
}

function renderApprovalCenter() {
  const project = state.projects.find(item => item.isCurrent === true);
  const form = $("#approvalForm");
  form.querySelectorAll("input,textarea,select,button[type=submit]").forEach(node => { node.disabled = !project; });
  $("#approvalProject").textContent = project ? "Proyek: " + project.title : "Pilih proyek aktif terlebih dahulu";
  const records = state.approvals.filter(item => item.projectId === project?.id).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  const labels = { pending:"MENUNGGU KEPUTUSAN", approved:"DISETUJUI", rejected:"DITOLAK", cancelled:"DIBATALKAN" };
  $("#approvalList").innerHTML = records.map(item => `
    <article class="approval-item">
      <div class="approval-top"><strong>${escapeHTML(item.title)}</strong><span class="approval-state">${labels[item.status] || escapeHTML(item.status)}</span></div>
      <p>${escapeHTML(item.description)}</p><div class="approval-impact"><b>Dampak:</b> ${escapeHTML(item.impact)}</div>
      <small>${escapeHTML(item.actionTypeLabel)} · ${safeDate(item.createdAt)}</small>
      ${item.status === "pending" ? `<div class="approval-actions"><button type="button" data-approval-action="approve" data-approval-id="${escapeHTML(item.id)}">Setujui</button><button type="button" data-approval-action="reject" data-approval-id="${escapeHTML(item.id)}">Tolak</button><button type="button" data-approval-action="cancel" data-approval-id="${escapeHTML(item.id)}">Batalkan</button></div>` : `<small>Keputusan: ${escapeHTML(item.decidedBy || "owner")} · ${safeDate(item.decidedAt || item.updatedAt)}</small>`}
    </article>`).join("");
  $("#emptyApprovals").hidden = records.length > 0;
  $("#approvalTotal").textContent = String(records.filter(item => item.status === "pending").length);
}

async function createApprovalRequest(input) {
  const project = state.projects.find(item => item.isCurrent === true);
  const request = { ...input, projectId: project?.id || null };
  const validation = validateApprovalRequest(request);
  if (!validation.ok) throw new Error("Lengkapi jenis aksi, judul, uraian, dampak, dan proyek aktif.");
  const now = new Date().toISOString();
  const typeLabels = { repository_change:"Perubahan repository", file_create:"Pembuatan file", file_update:"Perubahan file", file_delete:"Penghapusan file", external_access:"Akses layanan eksternal", cross_project:"Aksi lintas proyek", other:"Aksi lain" };
  const record = { id: crypto.randomUUID(), schemaVersion:1, ...request, actionTypeLabel:typeLabels[request.actionType], status:"pending", requestedBy:"owner/manual", createdAt:now, updatedAt:now, decidedAt:null, decidedBy:null };
  await putRecord("approvals", record);
  await addActivity("approval.requested", record.title, project.id);
  await refresh();
  notify("Permintaan persetujuan dicatat. Belum ada aksi yang dijalankan.");
}

function renderActivityTimeline() {
  const project = state.projects.find(item => item.isCurrent === true);
  $("#activityProject").textContent = project ? "Riwayat: " + project.title : "Riwayat workspace";
  const labels = {
    "workspace.initialized": "Workspace dibuat", "project.created": "Proyek dibuat",
    "project.selected": "Proyek diaktifkan", "job.saved": "Pekerjaan disimpan",
    "job.status_changed": "Status pekerjaan berubah", "memory.saved": "Ingatan ditambahkan",
    "memory.updated": "Ingatan diperbarui", "memory.deleted": "Ingatan dihapus",
    "artifact.saved": "Artefak ditambahkan", "artifact.updated": "Artefak diperbarui",
    "artifact.deleted": "Artefak dihapus", "approval.requested":"Permintaan persetujuan dibuat", "approval.approved":"Permintaan disetujui", "approval.rejected":"Permintaan ditolak", "approval.cancelled":"Permintaan dibatalkan", "backup.exported": "Cadangan diekspor",
    "backup.restored": "Cadangan dipulihkan"
  };
  const entries = state.activity
    .filter(item => !project || !item.projectId || item.projectId === project.id)
    .sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,30);
  $("#activityTimeline").innerHTML = entries.map(item => `
    <article class="timeline-item"><span class="timeline-dot" aria-hidden="true"></span><div class="timeline-content"><strong>${escapeHTML(labels[item.action] || item.action || "Aktivitas")}</strong><p>${escapeHTML(item.detail || "Aktivitas workspace")}</p><small>${safeDate(item.createdAt)}</small></div></article>`).join("");
  $("#emptyTimeline").hidden = entries.length > 0;
  $("#timelineTotal").textContent = String(entries.length);
}

function readSettings() {
  try { return JSON.parse(localStorage.getItem(settingsKey) || "{}"); }
  catch { return {}; }
}

function renderStudios() {
  const activeId = readSettings().activeStudio || "education";
  $("#studioList").innerHTML = STUDIOS.map(studio => `
    <article class="studio-card ${studio.id === activeId ? "is-active" : ""}">
      <div class="studio-card-top"><span class="studio-icon" aria-hidden="true">${studio.id === "education" ? "▤" : studio.id === "writing" ? "✎" : studio.id === "research" ? "⌕" : studio.id === "development" ? "⌘" : studio.id === "content" ? "▶" : studio.id === "creative" ? "✦" : studio.id === "business" ? "◇" : studio.id === "agents" ? "◎" : "▦"}</span><span class="studio-status">${escapeHTML(studio.status.toUpperCase())}</span></div>
      <strong>${escapeHTML(studio.title)}</strong><p>${escapeHTML(studio.description)}</p>
      ${studio.id === "video" ? (isFeatureEnabled("video.editor") ? `<a class="studio-action" href="./video-studio.html">Buka Video Studio ↗</a>` : `<span class="studio-locked">Video Studio dinonaktifkan di Pusat Kendali</span>`) : studio.id === "creative" ? `<a class="studio-action" href="./creative-studio.html">Buka Creative Studio ↗</a>` : studio.id === "agents" ? `<a class="studio-action" href="./agent-commons.html">Buka Agent Commons ↗</a>` : `<button type="button" data-studio="${escapeHTML(studio.id)}">${studio.id === activeId ? "Konteks aktif" : "Gunakan studio"}</button>`}
    </article>`).join("");
  $("#studioNotice").textContent = `Konteks aktif: ${STUDIOS.find(item => item.id === activeId)?.title || "Belum dipilih"}. Pemilihan ini hanya mengatur konteks workspace lokal; belum memanggil AI.`;
}


function aiSettings() {
  const settings = readSettings();
  return { endpoint: settings.aiEndpoint || "", clientId: settings.googleClientId || "" };
}
function setAIMessage(message, status = "BELUM TERHUBUNG") {
  $("#aiConnectionMessage").textContent = message;
  $("#aiConnectionStatus").textContent = status;
}
function updateAIControls() {
  const connected = hasGoogleCredential();
  const featureOn = isFeatureEnabled("ai.remoteCommand");
  $("#runAIButton").disabled = !connected || !featureOn || state.aiBusy;
  $("#aiTestButton").disabled = !connected || !featureOn || state.aiBusy;
  $("#runAIButton").textContent = state.aiBusy ? "Sedang bekerja..." : "Kirim ke AI";
}
async function configureGoogleLogin() {
  const settings = aiSettings();
  if (!settings.endpoint || !settings.clientId) {
    setAIMessage("Isi alamat Worker dan Google Client ID terlebih dahulu.");
    return;
  }
  try {
    validateWorkerEndpoint(settings.endpoint);
    await mountGoogleSignIn({
      clientId: settings.clientId,
      container: $("#googleSignInButton"),
      onCredential: () => {
        setAIMessage("Login Google berhasil. Token hanya disimpan di memori tab ini.", "LOGIN PEMILIK AKTIF");
        updateAIControls();
      }
    });
    setAIMessage("Konfigurasi tersimpan. Masuk menggunakan akun Google pemilik yang diizinkan Worker.", "MENUNGGU LOGIN");
  } catch (error) {
    setAIMessage(error.message);
    notify(error.message);
  }
}
async function testAIConnection() {
  const settings = aiSettings();
  state.aiBusy = true; updateAIControls();
  setAIMessage("Mengirim prompt uji yang tidak memuat data pribadi...", "MENGUJI");
  try {
    const response = await callAI({
      endpoint: settings.endpoint,
      task: "chat",
      messages: [{ role: "user", content: "Balas tepat satu kata: TERHUBUNG. Ini hanya uji koneksi." }]
    });
    setAIMessage("Gateway merespons. Model: " + (response.model || "tidak disebutkan") + ". Balasan: " + response.output, "AI TERHUBUNG");
    notify("Uji koneksi AI berhasil.");
  } catch (error) {
    setAIMessage("Uji koneksi gagal: " + error.message, "KONEKSI GAGAL");
  } finally {
    state.aiBusy = false; updateAIControls();
  }
}
async function runInstructionWithAI(instruction) {
  const settings = aiSettings();
  if (!isFeatureEnabled("ai.remoteCommand")) throw new Error("Perintah AI eksternal sedang dinonaktifkan. Aktifkan di Pusat Kendali Fitur terlebih dahulu.");
  if (!hasGoogleCredential()) throw new Error("Login Google pemilik belum aktif.");
  validateWorkerEndpoint(settings.endpoint);
  const project = state.projects.find(item => item.isCurrent === true);
  const studio = getStudio(readSettings().activeStudio || "education");
  const now = new Date().toISOString();
  const job = {
    id: crypto.randomUUID(), schemaVersion: 1,
    title: instruction.trim().split(/\s+/).slice(0,8).join(" ").slice(0,72),
    instruction: instruction.trim(), projectId: project?.id || null,
    projectTitle: project?.title || "Tanpa proyek", studioId: studio?.id || null,
    studioTitle: studio?.title || "Belum dipilih", status: "draft",
    statusLabel: "MENUNGGU AI", createdAt: now, updatedAt: now, history: []
  };
  job.assignment = assignWork(job);
  job.run = createWorkRun(job, now);
  const queued = transitionJob(job, "queued");
  const planning = transitionJob(queued, "planning");
  const running = transitionJob(planning, "running");
  running.assignment = job.assignment || assignWork(job);
  running.run = transitionRun(transitionRun(transitionRun(job.run || createWorkRun(job, now), "queued"), "planning"), "running");
  running.run = setRunStep(running.run, running.run.steps[0].id, "succeeded");
  running.run = setRunStep(running.run, running.run.steps[1].id, "running");
  running.statusLabel = "SEDANG DIKERJAKAN AI";
  await putRecord("jobs", running);
  await addActivity("job.started", job.id, project?.id || null);
  await refresh();
  $("#aiResult").hidden = false;
  $("#aiResult").textContent = "AI sedang mengerjakan instruksi...";
  try {
    const plan = createTaskPlan(job, { providerId: "cloudflare-workers-ai" });
    const result = await runTaskPlan(plan, {
      enabledProviders: ["cloudflare-workers-ai"],
      adapters: { "cloudflare-workers-ai": { generate: request => callAI({
        endpoint: settings.endpoint, task: request.task, messages: request.messages,
        maxOutputTokens: request.maxOutputTokens
      }) } }
    });
    const output = result.outputs.map(item => item.output).join("\n\n");
    let completedRun = transitionRun(running.run, "reviewing");
    completedRun = setRunStep(completedRun, completedRun.steps[1].id, "succeeded");
    completedRun = setRunStep(completedRun, completedRun.steps[2].id, "skipped");
    completedRun = transitionRun(completedRun, "succeeded");
    const succeeded = transitionJob(running, "succeeded");
    succeeded.run = completedRun;
    succeeded.statusLabel = "SELESAI · AI";
    succeeded.output = output;
    succeeded.provider = "cloudflare-workers-ai";
    succeeded.updatedAt = new Date().toISOString();
    await putRecord("jobs", succeeded);
    await addActivity("job.succeeded", job.id, project?.id || null);
    $("#aiResult").textContent = output;
    await refresh();
    notify("AI menyelesaikan pekerjaan. Hasil tersimpan di pekerjaan lokal.");
  } catch (error) {
    const failedRun = transitionRun(running.run, "failed");
    const failed = transitionJob(running, "failed");
    failed.run = setRunStep(failedRun, failedRun.steps[1].id, "failed");
    failed.statusLabel = "GAGAL · " + error.message;
    failed.error = error.message;
    failed.updatedAt = new Date().toISOString();
    await putRecord("jobs", failed);
    await addActivity("job.failed", error.message, project?.id || null);
    $("#aiResult").textContent = "Pekerjaan gagal: " + error.message;
    await refresh();
    throw error;
  }
}

async function createProject(title, goal, repositoryUrl) {
  const now = new Date().toISOString();
  const project = { id: crypto.randomUUID(), schemaVersion: 1, title, goal, repositoryUrl, status: "active", createdAt: now, updatedAt: now, isCurrent: false };
  await putRecord("projects", project);
  await setCurrentProject(project.id);
  await addActivity("project.created", title, project.id);
  await refresh();
  return project;
}

async function saveCommand(instruction) {
  if (!isFeatureEnabled("ai.localTemplates")) throw new Error("Template kerja lokal dinonaktifkan di Pusat Kendali Fitur.");
  const now = new Date().toISOString();
  const project = state.projects.find(item => item.isCurrent === true);
  const activeStudio = getStudio(readSettings().activeStudio || "education");
  const job = {
    id: crypto.randomUUID(),
    schemaVersion: 1,
    title: instruction.trim().split(/\s+/).slice(0,8).join(" ").slice(0,72),
    instruction: instruction.trim(),
    projectId: project?.id || null,
    projectTitle: project?.title || "Tanpa proyek",
    studioId: activeStudio?.id || null,
    studioTitle: activeStudio?.title || "Belum dipilih",
    status: "draft",
    statusLabel: "TERSIMPAN · AI BELUM AKTIF",
    createdAt: now,
    updatedAt: now
  };
  job.assignment = assignWork(job);
  job.run = createWorkRun(job, now);
  await putRecord("jobs", job);
  await addActivity("job.assigned", `${job.title} → ${job.assignment.agentName}`, project?.id || null);
  await addActivity("job.saved", job.id, project?.id || null);
  await refresh();
  $("#commandInput").value = "";
  $("#charCount").textContent = "0 / 5000";
  notify("Pekerjaan tersimpan di perangkat ini.");
}

function validateBackup(data) {
  if (!data || data.app !== "kelasku" || ![1, 2, 3, 4].includes(data.schemaVersion) || !data.data || typeof data.data !== "object") {
    throw new Error("File bukan cadangan Kelasku yang dikenali.");
  }
  for (const name of ["projects", "jobs", "activity"]) {
    if (!Array.isArray(data.data[name])) throw new Error("Struktur cadangan tidak lengkap: " + name);
  }
  const normalized = { ...data.data };
  for (const name of STORE_NAMES) {
    if (normalized[name] === undefined && ["memory", "artifacts", "approvals", "agentMessages", "agentTasks"].includes(name)) normalized[name] = [];
    if (!Array.isArray(normalized[name])) throw new Error("Struktur cadangan tidak lengkap: " + name);
    if (normalized[name].length > 10000) throw new Error("Jumlah data terlalu besar pada " + name);
    const ids = new Set();
    for (const item of normalized[name]) {
      if (!item || typeof item !== "object" || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) {
        throw new Error("Ada data atau ID ganda yang tidak valid pada " + name);
      }
      ids.add(item.id);
    }
  }
  return normalized;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  // Jangan cabut URL pada frame yang sama; browser mobile perlu waktu memulai unduhan.
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function exportBackup() {
  const payload = { app: "kelasku", schemaVersion: 3, exportedAt: new Date().toISOString(), data: {} };
  for (const name of STORE_NAMES) payload.data[name] = await getAll(name);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  downloadBlob(blob, `kelasku-backup-${new Date().toISOString().slice(0,10)}.json`);
  $("#backupStatus").textContent = "Cadangan diekspor " + safeDate(new Date().toISOString());
  await addActivity("backup.exported");
  await refresh();
}

async function importBackup(file) {
  if (file.size > 15 * 1024 * 1024) throw new Error("Ukuran cadangan melebihi 15 MB.");
  const payload = JSON.parse(await file.text());
  const data = validateBackup(payload);
  const counts = STORE_NAMES.map(name => `${data[name].length} ${name}`).join(", ");
  if (!confirm(`Pulihkan cadangan ini? Data Kelasku yang sekarang akan diganti.

Isi cadangan: ${counts}

Ekspor cadangan kondisi sekarang terlebih dahulu jika masih diperlukan.`)) return;
  const current = {};
  for (const name of STORE_NAMES) current[name] = await getAll(name);
  const safety = { app: "kelasku", schemaVersion: 2, exportedAt: new Date().toISOString(), data: current };
  const safetyBlob = new Blob([JSON.stringify(safety, null, 2)], { type: "application/json" });
  downloadBlob(safetyBlob, `kelasku-before-restore-${new Date().toISOString().slice(0,10)}.json`);
  await replaceAll(data);
  await addActivity("backup.restored");
  await refresh();
  notify("Cadangan dipulihkan. Data RuangKelas lama tidak disentuh.");
}


$("#approvalForm").addEventListener("submit", async event => {
  event.preventDefault();
  const input = { actionType: $("#approvalType").value, title: $("#approvalTitle").value.trim(), description: $("#approvalDescription").value.trim(), impact: $("#approvalImpact").value.trim() };
  try { await createApprovalRequest(input); $("#approvalForm").reset(); } catch (error) { notify(error.message); }
});
$("#approvalList").addEventListener("click", async event => {
  const button = event.target.closest("[data-approval-action]");
  if (!button) return;
  const item = state.approvals.find(entry => entry.id === button.dataset.approvalId);
  if (!item || item.status !== "pending") return;
  const action = button.dataset.approvalAction;
  const next = action === "approve" ? "approved" : action === "reject" ? "rejected" : "cancelled";
  const promptText = action === "approve" ? "Setujui permintaan ini? Persetujuan hanya dicatat; aksi tidak dijalankan." : action === "reject" ? "Tolak permintaan ini?" : "Batalkan permintaan ini?";
  if (!confirm(promptText)) return;
  try {
    const updated = transitionApproval(item, next);
    await putRecord("approvals", updated);
    await addActivity("approval." + next, item.title, item.projectId);
    await refresh();
    notify("Keputusan " + (next === "approved" ? "disetujui" : next === "rejected" ? "ditolak" : "dibatalkan") + " dan dicatat. Tidak ada aksi eksternal dijalankan.");
  } catch (error) { notify(error.message); }
});

$("#memoryForm").addEventListener("submit", async event => {
  event.preventDefault();
  const title = $("#memoryTitle").value.trim(), content = $("#memoryContent").value.trim(), editId = $("#memoryEditId").value || null;
  if (!title || !content) return;
  try { await saveProjectRecord("memory", title, content, $("#memoryKind").value, null, editId); $("#memoryForm").reset(); $("#memoryEditId").value = ""; $("#memorySubmit").textContent = "Simpan ingatan"; }
  catch (error) { notify(error.message); }
});
$("#artifactForm").addEventListener("submit", async event => {
  event.preventDefault();
  const title = $("#artifactTitle").value.trim(), content = $("#artifactContent").value.trim(), editId = $("#artifactEditId").value || null;
  if (!title || !content) return;
  let sourceUrl = null;
  try {
    const raw = $("#artifactSource").value.trim();
    if (raw) { const parsed = new URL(raw); if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Sumber harus menggunakan HTTPS atau HTTP."); sourceUrl = parsed.href; }
    await saveProjectRecord("artifacts", title, content, $("#artifactType").value, sourceUrl, editId);
    $("#artifactForm").reset(); $("#artifactEditId").value = ""; $("#artifactSubmit").textContent = "Simpan artefak";
  } catch (error) { notify(error.message); }
});
$("#memoryList").addEventListener("click", async event => {
  const edit = event.target.closest("[data-edit-memory]");
  if (edit) {
    const item = state.memory.find(entry => entry.id === edit.dataset.editMemory);
    if (!item) return;
    $("#memoryEditId").value = item.id; $("#memoryKind").value = item.kind;
    $("#memoryTitle").value = item.title; $("#memoryContent").value = item.content;
    $("#memorySubmit").textContent = "Simpan perubahan"; $("#memoryTitle").focus(); return;
  }
  const button = event.target.closest("[data-delete-memory]");
  if (!button || !confirm("Hapus catatan ini dari proyek?")) return;
  const item = state.memory.find(entry => entry.id === button.dataset.deleteMemory);
  await deleteRecord("memory", button.dataset.deleteMemory); await addActivity("memory.deleted", item?.title || "", item?.projectId || null); await refresh();
});
$("#artifactList").addEventListener("click", async event => {
  const edit = event.target.closest("[data-edit-artifact]");
  if (edit) {
    const item = state.artifacts.find(entry => entry.id === edit.dataset.editArtifact);
    if (!item) return;
    $("#artifactEditId").value = item.id; $("#artifactType").value = item.type;
    $("#artifactTitle").value = item.title; $("#artifactContent").value = item.content;
    $("#artifactSource").value = item.sourceUrl || "";
    $("#artifactSubmit").textContent = "Simpan perubahan"; $("#artifactTitle").focus(); return;
  }
  const button = event.target.closest("[data-delete-artifact]");
  if (!button || !confirm("Hapus artefak ini dari proyek?")) return;
  const item = state.artifacts.find(entry => entry.id === button.dataset.deleteArtifact);
  await deleteRecord("artifacts", button.dataset.deleteArtifact); await addActivity("artifact.deleted", item?.title || "", item?.projectId || null); await refresh();
});

$("#jobList").addEventListener("click", async event => {
  const button = event.target.closest("[data-job-action]");
  if (!button) return;
  const job = state.jobs.find(item => item.id === button.dataset.jobId);
  if (!job) return;
  const action = button.dataset.jobAction;
  const nextStatus = action === "cancel" ? "cancelled" : "queued";
  const labels = { queued: "DALAM ANTREAN · AI BELUM AKTIF", cancelled: "DIBATALKAN" };
  try {
    const updated = { ...transitionJob(job, nextStatus), statusLabel: labels[nextStatus] };
    if (updated.run && nextStatus === "cancelled" && ["draft","queued"].includes(updated.run.status)) updated.run = transitionRun(updated.run, "cancelled");
    if (updated.run && nextStatus === "queued" && ["draft","failed"].includes(updated.run.status)) updated.run = transitionRun(updated.run, "queued");
    await putRecord("jobs", updated);
    await addActivity("job.status_changed", `${job.title}: ${nextStatus}`, job.projectId || null);
    await refresh();
    notify(nextStatus === "queued" ? "Pekerjaan masuk antrean lokal. Belum ada AI yang dijalankan." : "Pekerjaan dibatalkan.");
  } catch (error) { notify(error.message); }
});

$("#studioList").addEventListener("click", event => {
  const button = event.target.closest("[data-studio]");
  if (!button) return;
  const studio = STUDIOS.find(item => item.id === button.dataset.studio);
  if (!studio) return;
  const settings = readSettings();
  localStorage.setItem(settingsKey, JSON.stringify({ ...settings, activeStudio: studio.id }));
  renderStudios();
});

$("#commandForm").addEventListener("submit", async event => {
  event.preventDefault();
  const instruction = $("#commandInput").value.trim();
  if (!instruction) return;
  try { await saveCommand(instruction); } catch (error) { notify(error.message); }
});
$("#runAIButton").addEventListener("click", async () => {
  const instruction = $("#commandInput").value.trim();
  if (!instruction) { notify("Tulis instruksi terlebih dahulu."); return; }
  state.aiBusy = true; updateAIControls();
  try { await runInstructionWithAI(instruction); $("#commandInput").value = ""; $("#charCount").textContent = "0 / 5000"; }
  catch (error) { notify(error.message); }
  finally { state.aiBusy = false; updateAIControls(); }
});
$("#aiSettingsForm").addEventListener("submit", async event => {
  event.preventDefault();
  try {
    const endpoint = validateWorkerEndpoint($("#aiEndpoint").value.trim());
    const clientId = $("#googleClientId").value.trim();
    if (!clientId.endsWith(".apps.googleusercontent.com")) throw new Error("Google Client ID tidak valid.");
    const settings = readSettings();
    localStorage.setItem(settingsKey, JSON.stringify({ ...settings, aiEndpoint: endpoint, googleClientId: clientId }));
    clearGoogleCredential(); updateAIControls();
    await configureGoogleLogin();
    notify("Konfigurasi AI disimpan di perangkat ini.");
  } catch (error) { setAIMessage(error.message); notify(error.message); }
});
$("#aiDisconnectButton").addEventListener("click", () => { clearGoogleCredential(); $("#googleSignInButton").replaceChildren(); setAIMessage("Sesi login di tab ini telah diakhiri.", "KELUAR"); updateAIControls(); });
$("#aiTestButton").addEventListener("click", () => testAIConnection());
$("#workMode").addEventListener("change", event => updateFeatureMode(event.target.value));
$("#featurePreset").addEventListener("change", event => {
  if (!event.target.value) return;
  try { applyFeaturePreset(event.target.value); renderFeatureCenter(); updateAIControls(); notify("Preset fitur diterapkan."); }
  catch (error) { notify(error.message); }
});
$("#featureSearch").addEventListener("input", renderFeatureCenter);
$("#featureFilter").addEventListener("change", renderFeatureCenter);
$("#featureGroups").addEventListener("change", event => {
  const input = event.target.closest("[data-feature-toggle]");
  if (!input) return;
  try {
    setFeatureEnabled(input.dataset.featureToggle, input.checked);
    renderFeatureCenter(); updateAIControls();
    notify(input.checked ? "Fitur diaktifkan." : "Fitur dinonaktifkan. Data proyek tidak dihapus.");
  } catch (error) { input.checked = !input.checked; notify(error.message); }
});
$("#commandInput").addEventListener("input", event => { $("#charCount").textContent = `${event.target.value.length} / 5000`; });
$("#newProjectButton").addEventListener("click", () => { $("#projectForm").hidden = false; $("#projectTitle").focus(); });
$("#cancelProjectButton").addEventListener("click", () => { $("#projectForm").reset(); $("#projectForm").hidden = true; });
$("#projectForm").addEventListener("submit", async event => {
  event.preventDefault();
  const title = $("#projectTitle").value.trim();
  if (!title) return;
  try {
    const repositoryUrl = normalizeRepositoryUrl($("#projectRepository").value);
    await createProject(title, $("#projectGoal").value.trim(), repositoryUrl);
    $("#projectForm").reset();
    $("#projectForm").hidden = true;
    notify("Proyek dibuat.");
  } catch (error) { notify(error.message); }
});
$("#projectList").addEventListener("click", async event => {
  const button = event.target.closest("[data-project]");
  if (!button) return;
  const project = state.projects.find(item => item.id === button.dataset.project);
  if (!project) return;
  try {
    await setCurrentProject(project.id);
    await addActivity("project.selected", project.title, project.id);
    notify("Proyek aktif: " + project.title);
    await refresh();
  } catch (error) { notify(error.message); }
});
$("#exportButton").addEventListener("click", () => exportBackup().catch(error => notify(error.message)));
$("#importButton").addEventListener("click", () => $("#importFile").click());
$("#importFile").addEventListener("change", async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try { await importBackup(file); } catch (error) { notify("Gagal memulihkan: " + error.message); }
  event.target.value = "";
});

function updateConnection() {
  const online = navigator.onLine;
  $("#connectionState").classList.toggle("offline", !online);
  $("#connectionState").innerHTML = `<i></i> ${online ? "ONLINE · DATA LOKAL" : "OFFLINE · DATA LOKAL"}`;
}
window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);
updateConnection();

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  state.deferredInstall = event;
  $("#installButton").hidden = false;
});
$("#installButton").addEventListener("click", async () => {
  if (!state.deferredInstall) return;
  state.deferredInstall.prompt();
  await state.deferredInstall.userChoice;
  state.deferredInstall = null;
  $("#installButton").hidden = true;
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(error => console.warn("Service worker tidak aktif:", error)));
}

try {
  await refresh();
  const settings = readSettings();
  $("#aiEndpoint").value = settings.aiEndpoint || "";
  $("#googleClientId").value = settings.googleClientId || "";
  updateAIControls();
  if (settings.aiEndpoint && settings.googleClientId) await configureGoogleLogin();
  if (!settings.firstVisitNoted) {
    await addActivity("workspace.initialized");
    localStorage.setItem(settingsKey, JSON.stringify({ ...settings, firstVisitNoted: true }));
  }
} catch (error) {
  console.error(error);
  notify("Penyimpanan tidak tersedia: " + error.message);
}