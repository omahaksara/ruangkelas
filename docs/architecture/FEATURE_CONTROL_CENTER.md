# Kelasku — Feature Control Center

Status: Phase 1 implementation in progress. The local registry, settings, presets, and selected runtime gates are now implemented; provider quota adapters, per-project overrides, and the remaining studio integrations are not.

## Product decision

Kelasku is modular. Users control which capabilities are enabled for a project or device. A feature being disabled, unavailable, or out of quota must not break unrelated features.

The control center is not a collection of fake switches. Every switch must change a real capability gate and explain its effect.

## Core experience

Provide a central page called **Pusat Kendali Fitur** with:
- master enable/disable for optional feature groups;
- per-feature switches;
- per-project overrides where relevant;
- provider/model selection;
- quota and usage visibility where a provider exposes reliable quota data;
- device capability and storage indicators;
- dependency explanations and graceful fallback;
- reset-to-recommended settings.

Feature groups:
1. AI & Writing
2. Video Production
3. Voice & Audio
4. Image & Illustration
5. Documents & PDF
6. Education Studio
7. Research & Web
8. Local Automation / Workers
9. Storage, Backup & Sync
10. Experimental Labs

## Feature states

Do not model everything as a boolean. Each feature has:
- enabled: user wants it available;
- availability: available, unsupported, missing-model, offline, permission-required, dependency-missing, quota-exhausted, error;
- executionMode: browser-local, local-worker, connected-provider, manual;
- quota: unknown, unlimited-local, remaining, exhausted, resetAt, unit, source;
- dependencies: feature/model/runtime requirements;
- privacy: local-only or external-processing disclosure;
- lastHealthCheck: timestamp and diagnostic summary.

A feature is runnable only when enabled and its dependencies, permissions, device support, and quota gates pass. Unknown quota must remain unknown; never display invented remaining credits.

## Feature registry

Use a declarative registry as the single source of truth. Each entry includes:
- stable id and group;
- label, description, maturity (stable/beta/experimental);
- default enabled state;
- execution modes and adapter id;
- dependencies and conflicts;
- quota policy and provider quota adapter, if any;
- data handling classification;
- fallback feature ids;
- capability probe and health-check function identifier;
- user-facing unavailable/disabled reason.

Initial video and media feature IDs:
- video.promptDirector
- video.storyboard
- video.sceneComposer
- video.timelineEditor
- video.captionImportExport
- video.autoTranscription
- video.motionGraphics
- video.imageAssets
- video.localImageGeneration
- video.exportWebM
- video.exportMP4
- voice.arboBrowser
- voice.arboLocal
- voice.larasLocal
- voice.manualImport
- audio.mixer
- audio.noiseTools
- audio.musicLibrary
- image.uploadAssets
- image.svgIllustrations
- image.localGeneration
- worker.localFFmpeg

Other studios use the same registry pattern; this list is an initial catalog, not a claim that all these features exist yet.

## Quota and provider controls

- Keep provider quota separate from local model/device capacity.
- Show provider name, model, observed quota, last checked time, and whether the provider exposes a trustworthy quota endpoint.
- A quota limit can be configured by the user even when the provider cannot report actual usage.
- Support per-day/per-month user-defined budgets and a hard stop at the user's configured limit when usage can be measured.
- Before an external provider call, show which provider/model will receive the request and what data is sent.
- If quota is exhausted or uncertain under a strict-budget setting, block the call and offer local/manual alternatives.
- Never silently switch to a paid provider or consume another provider's quota.
- Do not promise unlimited free AI compute. Local inference still consumes device memory, battery, storage, and time.

## Dependency and graceful-degradation rules

Examples:
- If cloud AI is off or quota-exhausted, manual editing, local TTS, built-in scene templates, timeline editing, and local export remain available where supported.
- If local TTS model is not downloaded, offer model download or manual audio import; do not invoke paid cloud TTS.
- If image generation is unavailable, use uploaded assets and built-in SVG/Canvas illustrations.
- If MP4 export is unsupported, keep the project editable and offer a verified WebM export if available.
- If local FFmpeg worker is disconnected, browser-supported features remain available.
- Turning off a feature must not delete its files or project data. It only prevents new use until re-enabled.

## Settings precedence

Resolve settings in this order:
1. global user preference;
2. device capability / permission gate;
3. project-specific override;
4. explicit per-action confirmation.

A project may request a feature that is globally disabled, but must ask the user before temporarily enabling it. A project override cannot bypass quota, privacy, permission, or device safety gates.

## UI requirements

Each feature row shows:
- name and short purpose;
- switch;
- status text (Active, Off, Not supported, Model missing, Quota exhausted, Needs permission, Error);
- execution mode and model/provider;
- estimated download size / storage when known;
- last health check;
- a details panel with dependencies, privacy, quota source, and fallback.

Provide filters: All, Active, Off, Unavailable, Experimental. Provide search by feature name. Provide group-level enable/disable but never enable a feature whose hard dependencies are missing.

## Data and privacy

- Store preferences locally by default.
- Export/import settings as portable JSON.
- Do not store API keys in public repository, browser localStorage, project JSON, or exported backups. Use an appropriate secret store only if a future authenticated backend is introduced.
- Local-only features must not transmit content.
- External-processing features must disclose provider and payload before first use and respect project-level privacy settings.
- Usage logs should store feature id, mode, timestamp, approximate resource usage where measurable, and provider usage only when reliably reported. Avoid storing private prompt/media content in telemetry.

## Implementation phases

Phase 1 — Registry and truthful status:
- create typed feature registry;
- implement settings persistence and import/export;
- show capability and dependency statuses;
- switches affect real feature gates.

Phase 2 — Video/Voice integration:
- register the current browser video editor and verified export paths;
- register ArboTTS only after browser and target-device tests;
- keep Laras/local FFmpeg as optional worker features;
- register image generation as experimental until model/license/device checks pass.

Phase 3 — Quota adapters:
- provider-specific quota adapters only for providers that expose supported usage/quota information;
- user-defined hard budgets for providers without reliable quota APIs;
- explicit approval before external calls.

Phase 4 — Project-level presets:
- Minimal / Local-only / Balanced / Full (where supported);
- presets are transparent bundles of switches, not hidden provider changes.

## Acceptance criteria

1. Every visible switch changes a real feature gate.
2. No switch claims a feature is available when its adapter/model/runtime is missing.
3. Unknown quota is never represented as zero or unlimited.
4. Exhausted quota blocks external calls and does not trigger paid fallback.
5. Disabling a feature does not delete project data or disable unrelated features.
6. Local-only mode makes no external inference or media requests beyond explicitly required model downloads.
7. Per-project settings cannot bypass global privacy, permission, or quota controls.
8. Settings survive reload and can be exported/imported.
9. UI is usable on narrow Android screens.
10. All statuses and failure reasons are understandable in Indonesian.


## Implementation update — 7 December 2026

Implemented on the Kelasku foundation branch:
- `kelasku/core/features.js`: declarative registry, local persistence, presets, and hard blocking for missing models/runtimes.
- `kelasku/index.html` / `kelasku/app.js` / `kelasku/styles.css`: responsive Feature Control Center with Manual / Hybrid / Auto preference, search, filters, presets, and per-feature switches.
- AI remote command and local task-template switches now gate their corresponding actions.
- Video Studio, Whisper transcription, and WebM export switches are enforced inside the video page, including direct URL entry.
- Service worker shell cache v10 includes the registry module.
- Unsupported/unintegrated image, audio, PDF, and local-worker modules are shown as unavailable and cannot be enabled.

Not yet implemented:
- Auto mode does not yet run a complete multi-stage workflow; it is a saved operating preference with an explicit UI warning.
- Provider quota is not queried. The UI reports quota as unknown and does not assume unlimited usage.
- Per-project overrides, import/export of feature preferences, provider/model selection, and remaining studio gates are future phases.
- The registry is a local client-side control, not a security boundary for a future server. The Worker must enforce provider permissions and budgets independently.
