import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(path, "utf8");
const html = read("kelasku/index.html");
const app = read("kelasku/app.js");
const storage = read("kelasku/storage.js");
const features = read("kelasku/core/features.js");
const sw = read("kelasku/service-worker.js");
const manifest = JSON.parse(read("kelasku/manifest.json"));

for (const path of ["kelasku/styles.css", "kelasku/icon.svg", "kelasku/README.md", "kelasku/core/orchestration.js", "kelasku/core/features.js", "kelasku/video-studio.html", "kelasku/video-studio.css", "kelasku/video-studio.js", "kelasku/agent-commons.html", "kelasku/agent-commons.css", "kelasku/agent-commons.js", "kelasku/core/agent-protocol.js", ".github/workflows/agent-task-intake.yml"]) {
  assert.ok(existsSync(path), `Missing shell asset: ${path}`);
}
assert.equal(manifest.start_url, "./");
const videoHtml = read("kelasku/video-studio.html");
const videoJs = read("kelasku/video-studio.js");
const videoCss = read("kelasku/video-studio.css");
assert.ok(videoHtml.includes('id="transcribeButton"') && videoHtml.includes('id="exportButton"'));
assert.ok(videoJs.includes("automatic-speech-recognition") && videoJs.includes("onnx-community/whisper-tiny"));
assert.ok(videoJs.includes("canvas.captureStream") && videoJs.includes("MediaRecorder"));
assert.ok(videoJs.includes("parseSubtitles") && videoJs.includes("drawOverlay"));
assert.equal(manifest.scope, "./");
assert.ok(html.includes('type="module" src="./app.js"'));
assert.ok(html.includes('rel="manifest" href="./manifest.json"'));
assert.equal(html.includes("\\n      <section"), false, "HTML must not contain escaped newline text.");
for (const id of ["teamHeading", "agentRoster", "teamAgentTotal", "teamJobTotal", "teamQueueTotal", "commandForm", "projectForm", "projectList", "jobList", "exportButton", "importButton", "importFile", "studioList", "studioNotice", "projectRepository", "queuedTotal", "memoryForm", "artifactForm", "memoryList", "artifactList", "libraryProject", "activityTimeline", "approvalForm", "approvalList", "approvalProject", "approvalTotal", "emptyApprovals", "approvalType", "approvalTitle", "approvalDescription", "approvalImpact", "activityProject", "timelineTotal", "emptyTimeline", "memoryEditId", "artifactEditId", "memorySubmit", "artifactSubmit", "aiSettingsForm", "aiEndpoint", "googleClientId", "googleSignInButton", "aiTestButton", "aiDisconnectButton", "runAIButton", "aiResult"]) {
  assert.ok(html.includes(`id="${id}"`), `Missing UI element: ${id}`);
}
for (const id of ["featureHeading", "workMode", "featurePreset", "featureSearch", "featureFilter", "featureGroups", "featureEnabledCount"]) assert.ok(html.includes(`id="${id}"`), `Missing feature control UI: ${id}`);
assert.ok(app.includes("./core/features.js") && app.includes("setFeatureEnabled") && app.includes("isFeatureEnabled"), "Feature switches must be wired to real feature gates.");
assert.ok(features.includes("FEATURE_REGISTRY") && features.includes("applyFeaturePreset") && features.includes("readFeatureSettings"), "Feature registry must support persistence and presets.");
assert.ok(videoJs.includes("isFeatureEnabled(\"video.editor\")") && videoJs.includes("isFeatureEnabled(\"video.autoTranscription\")") && videoJs.includes("isFeatureEnabled(\"video.exportWebM\")"), "Video feature switches must gate the actual editor, transcription, and export.");
for (const feature of ["saveCommand", "exportBackup", "importBackup", "validateBackup", "downloadBlob", "renderStudios", "data-studio", "renderProjectLibrary", "saveProjectRecord", "data-delete-memory", "data-delete-artifact", "data-edit-memory", "data-edit-artifact", "renderActivityTimeline", "renderApprovalCenter", "createApprovalRequest", "data-approval-action"]) {
  assert.ok(app.includes(feature), `Missing feature: ${feature}`);
}
assert.ok(app.includes("./core/studios.js"), "Workspace UI must consume the central studio registry.");
assert.ok(app.includes("./core/projects.js"), "Project Hub must use the repository URL policy.");
assert.ok(app.includes("setCurrentProject"), "Active project selection must use the atomic storage operation.");
assert.ok(app.includes("./core/orchestration.js"), "Workspace must use local assignment and run orchestration.");
assert.ok(app.includes("renderTeam"), "Workspace must render the AI organization.");
assert.ok(app.includes("transitionRun"), "AI jobs must record run lifecycle.");
assert.ok(app.includes("transitionJob"), "Job queue controls must use the validated lifecycle state machine.");
assert.ok(app.includes("data-job-action"), "Job queue controls must be wired to the job list.");
assert.ok(app.includes("project.repositoryUrl"), "Project cards must display the linked repository.");
assert.ok(app.includes("activeStudio"), "Selected studio must persist as workspace context.");
assert.ok(app.includes("studioId: activeStudio?.id"), "New jobs must retain their originating studio context.");
assert.ok(app.includes("ids.has(item.id)"), "Backup restore must reject duplicate record IDs.");
assert.ok(app.includes("[1, 2, 3, 4].includes(data.schemaVersion)"), "Backup restore must accept v1, v2 and v3 exports.");
assert.ok(app.includes("normalized[name] = []"), "Legacy v1 backups must initialize new stores without losing old data.");
assert.ok(app.includes("projectId === project?.id"), "Memory and artifacts must be filtered to the active project.");
assert.ok(app.includes("state.activity = await getAll(\"activity\")"), "Timeline must load activity records from IndexedDB.");
assert.ok(app.includes("item.projectId === project.id"), "Project timeline must filter events by active project.");
assert.ok(app.includes("memory.updated") && app.includes("artifact.updated"), "Editing library records must create timeline events.");
assert.ok(app.includes("await addActivity(\"project.selected\""), "Project switching must be recorded in the timeline.");
assert.ok(storage.includes("projectId: typeof projectId === \"string\""), "Activity events must support explicit project association.");
assert.ok(app.includes("schemaVersion: 3, exportedAt:"), "New backups must include the v3 approval store.");
assert.ok(app.includes("window.setTimeout(() => URL.revokeObjectURL(url), 1500)"), "Downloads must not revoke their object URL immediately.");
assert.ok(storage.includes('"kelasku-workspace"'));
assert.ok(storage.includes('["projects", "jobs", "activity", "memory", "artifacts", "approvals", "agentMessages", "agentTasks"]'));
assert.ok(storage.includes("const DB_VERSION = 4"), "IndexedDB must migrate existing v1 databases without recreating them.");
assert.ok(storage.includes("export async function deleteRecord"), "Memory and artifact records need a scoped deletion operation.");
assert.ok(storage.includes("function transactionDone"), "IndexedDB completion handlers must be registered before requests.");
assert.ok(storage.includes("await Promise.all([requestResult"), "Reads and writes must wait for transaction completion.");
assert.ok(!app.includes("ruangkelas-"), "Kelasku app must not access RuangKelas storage keys.");
assert.ok(!storage.includes("ruangkelas-"), "Kelasku storage adapter must not access RuangKelas storage keys.");
assert.ok(sw.includes("SHELL_FILES"));
assert.ok(sw.includes("./core/studios.js"), "Service worker must cache imported studio registry for offline launch.");
assert.ok(sw.includes("./core/projects.js"), "Service worker must cache Project Hub validation module for offline launch.");
assert.ok(sw.includes("./core/approvals.js"), "Service worker must cache Approval Center contracts.");
assert.ok(sw.includes("./core/ai-runtime.js"), "Service worker must cache the bounded AI runtime.");
assert.ok(sw.includes("./core/ai-client.js"), "Service worker must cache the AI client module.");
assert.ok(app.includes('transitionJob(queued, "planning")'), "AI jobs must follow the validated planning state.");
assert.ok(app.includes("job.output ?"), "Completed AI output must remain visible from job history.");
assert.ok(app.includes("runInstructionWithAI") && app.includes("callAI"), "Command Center must wire authenticated AI execution.");
assert.ok(app.includes("clearGoogleCredential"), "AI logout must clear the in-memory credential.");
assert.ok(!app.includes("localStorage.setItem(settingsKey, JSON.stringify({ ...settings, accessToken"), "ID tokens must never be persisted in localStorage.");
assert.ok(sw.includes("./core/contracts.js"), "Service worker must cache shared contracts for offline launch.");
assert.ok(sw.includes("shellUrls.has(url.href)"), "Service worker must cache only explicitly listed shell files.");
assert.ok(sw.includes("if (!shellUrls.has(url.href)) return;"), "Service worker must ignore all non-shell requests.");
assert.ok(videoJs.includes("state.restorePending=true"), "Restored edits must survive relinking the source video.");
assert.ok(videoJs.includes("state.restorePending=false"), "Source relinking must clear the pending restore flag.");
assert.ok(videoJs.includes('["#aspect","#captionStyle","#captionSize","#captionPosition"].forEach'), "Canvas and caption setting changes must be recorded for undo.");
console.log("Kelasku static foundation checks passed.");

assert.ok(videoHtml.includes('id="projectImport"'), "Video Studio must expose project restore.");
assert.ok(videoJs.includes("renderEditableCues") && videoJs.includes("data-save-cue"), "Subtitle segments must be editable.");
assert.ok(videoJs.includes("languageName=lang"), "Whisper must receive normalized language names.");
assert.ok(videoJs.includes("cue.words") && videoJs.includes('style==="karaoke"'), "Karaoke captions must use word timestamps when available.");
assert.ok(videoJs.includes("projectImport") && videoJs.includes("data.version!==1"), "Project restore must validate the project schema.");

assert.ok(videoHtml.includes('id="undoEdit"') && videoHtml.includes('id="redoEdit"'), "Video Studio must expose undo and redo controls.");
assert.ok(videoJs.includes("function undoEdit()") && videoJs.includes("function redoEdit()"), "Video Studio must provide undo and redo operations.");
assert.ok(videoJs.includes("history.limit") && videoJs.includes("structuredClone(state.cues)"), "Edit history must be bounded and snapshot project metadata.");
assert.ok(videoJs.includes("Array.isArray(x.words)?") && videoJs.includes("Number(w.start)"), "Project restore must preserve validated word timestamps.");
assert.ok(videoJs.includes("window.addEventListener(\"keydown\""), "Undo and redo keyboard shortcuts must be wired.");

assert.ok(videoHtml.includes('id="timelineCanvas"') && videoHtml.includes('id="overlayLane"') && videoHtml.includes('id="captionLane"'), "Video Studio must expose separate timed graphic and subtitle lanes.");
for (const feature of ["function renderTimeline()", "function snapTimeline(value)", "timelineCanvas.addEventListener(\"pointerdown\"", "timelineCanvas.addEventListener(\"pointermove\"", "data-timeline-kind", "clip-resize", "historyRecord();renderTimeline()", "timelineFit", "timelineZoom"]) {
  assert.ok(videoJs.includes(feature), `Missing timeline editing behavior: ${feature}`);
}
assert.ok(videoCss.includes(".timeline-track") && videoCss.includes(".timeline-clip.is-selected") && videoCss.includes(".clip-resize"), "Timeline must style distinct tracks, selected clips, and resize handles.");
assert.ok(videoJs.includes('replace(/\\\\s+([,.!?])/g,"$1")')===false, "Subtitle punctuation cleanup must not use a literal backslash-s pattern.");
console.log("Kelasku Video Studio timeline checks passed.");
const agentHtml=read("kelasku/agent-commons.html");
const agentJs=read("kelasku/agent-commons.js");
const agentCss=read("kelasku/agent-commons.css");
assert.ok(agentHtml.includes('id="channels"')&&agentHtml.includes('id="messageForm"')&&agentHtml.includes('id="tasks"'),"Agent Commons must expose channels, message composer, and task queue.");
assert.ok(agentJs.includes('putRecord("agentMessages"')&&agentJs.includes('putRecord("agentTasks"')&&agentJs.includes("waiting_for_runtime"),"CEO messages must persist and direct messages must create explicit pending tasks.");
assert.ok(agentJs.includes("BUILTIN_AGENTS")&&agentJs.includes("exportQueue")&&agentJs.includes("toGitHubIssuePacket"),"Agent Commons must use the central agent registry and validated GitHub issue packets.");
const protocol=read("kelasku/core/agent-protocol.js");
assert.ok(protocol.includes("validateAgentTaskEnvelope")&&protocol.includes("agentTaskIdempotencyKey")&&protocol.includes("internal-only"),"GitHub task bridge must validate task envelopes, privacy, and idempotency.");
const intake=read(".github/workflows/agent-task-intake.yml");
assert.ok(intake.includes("github.event.repository.private == true")&&intake.includes("issues: write")&&intake.includes("agent-task-validation"),"GitHub task intake must be private-repository-only and update an acknowledgement comment.");
assert.ok(agentCss.includes(".conversation")&&agentCss.includes("@media"),"Agent Commons must include responsive conversation UI.");

