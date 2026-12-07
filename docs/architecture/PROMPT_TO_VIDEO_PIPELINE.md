# Kelasku — Prompt-to-Video Production Pipeline

Status: architecture and implementation plan. This document does not claim the pipeline is implemented.

## Product goal

A user gives one brief prompt. Kelasku turns it into an editable, reviewable video project:

Prompt → creative brief → script → scene plan → visual assets → voice-over → captions → motion composition → preview → export.

The output is a composed video made from scenes, images/illustrations, text, audio, and motion. It is not a promise of unlimited text-to-video diffusion generation. A free, reliable, unrestricted hosted video-generation API is not assumed to exist.

## User experience

1. Enter a natural-language prompt, target platform, duration, aspect ratio, language, voice preference, and visual direction.
2. Planner returns a structured proposal: hook, narration, scene-by-scene storyboard, visual instructions, on-screen text, timing, and sound direction.
3. User reviews and edits the script/storyboard before asset generation.
4. Asset planner classifies every scene:
   - use a user-uploaded image/video;
   - create a deterministic illustration or motion graphic from HTML/SVG/Canvas;
   - optionally generate an image with a separately installed local image model;
   - request a user-provided asset if rights or model capability are uncertain.
5. Voice engine synthesizes narration locally where supported.
6. Caption engine aligns transcript to audio; user can correct all text/timing.
7. Composer animates scenes and combines narration, music, effects, captions, and transitions.
8. Preview and quality checks run before the user approves export.
9. Export produces a local file and saves a portable project manifest. No automatic upload.

## Prompt-to-project contract

The planner must return validated structured data, not only prose. Initial schema:

- schemaVersion, projectId, title, language, durationFrames, fps, canvas.
- creativeBrief: audience, objective, tone, platform, visualStyle, CTA.
- script: hook, narration paragraphs, CTA, pronunciation notes.
- scenes[]: stable id, startFrame, endFrame, narrationText, visualMode, visualPrompt, assetRefs, onScreenText, motionPreset, transition, audioCues.
- voice: engineId, modelId, voiceId, rate, pitch where supported, pronunciationDictionary.
- captions: text, startFrame, endFrame, optional word timings, style.
- audio: narration asset, optional music/effects assets, gain and fade envelopes.
- exportProfile: container, codec, dimensions, fps, audio settings.

Validation:
- unique stable IDs; finite integer frame values; no negative duration; scenes must not overlap unless explicitly layered;
- total scene duration must fit the project duration;
- all referenced assets must exist or be marked unresolved;
- every external asset must retain source/license/attribution metadata;
- planner output is a draft until user review; no hidden execution of actions embedded in prompts or imported documents.

## Voice engine strategy

### First candidate: ArboTTS

Repository: https://github.com/ARBO-TEAM/arboTTS (MIT code license).

- Candidate for local CPU inference and a browser WASM demo.
- Repository documents Indonesian/English voices and multiple model tiers, including Omar/Nina and other personas.
- Its small Paradee/Nano browser model is not the same model/voice quality as the larger Omar/Nina tiers.
- Model weights and third-party components must be checked separately from the code license. Keep the model license/attribution manifest with each shipped model.
- Treat the repository's voice-quality and speed numbers as upstream claims until Kelasku runs repeatable listening tests on target devices.

### Second candidate: Laras TTS

Repository: https://github.com/Urdemonlord/laras-tts.

- Candidate for local CPU-first Indonesian narration and user-consented voice reference experiments.
- Code is MIT OR Apache-2.0; model weights have separate CC-BY-4.0 terms and attribution requirements.
- The Indonesian model is substantially larger than the lightweight browser tier; prefer optional desktop/local-worker mode rather than blocking the browser editor.
- Voice cloning is disabled by default. Only allow a user's own voice or a voice with explicit documented permission. No impersonation of public figures or third parties.

### Voice interface

Define a provider-neutral VoiceAdapter:
- capabilities()
- listVoices()
- synthesize({ text, language, voice, rate, pronunciationDictionary }, signal)
- returns local audio Blob/file metadata, duration/sample rate, warnings, model/license attribution.
- dispose() releases model and audio resources.

Do not silently fall back to a paid cloud voice. If a model is not installed or device memory is insufficient, explain the limitation and offer text-only/manual audio import.

## Visual asset strategy

Priority order:
1. User-owned/uploaded footage and images.
2. Original deterministic SVG/Canvas/HTML illustrations and typography, generated from scene data.
3. Optional local image-generation model, only after separate runtime, model-license, device-memory, and Android compatibility tests.
4. External stock assets only when source and license permit the intended use; record attribution and source.

Do not make an unverified WebGPU Stable Diffusion demo a production dependency. Large diffusion models may be impractical on low-memory phones. Image-generation capability must be optional and must not prevent a video made from user assets and built-in motion graphics.

Generated still images can be animated using pan/zoom, parallax, masks, text reveals, camera moves, and transitions. This creates a composed motion video; it is not the same as generating new photorealistic video frames with a text-to-video model.

## Render architecture

- Keep the current browser-local WebM Video Studio as fallback.
- Keep the neutral frame-based project model from VIDEO_ENGINE_ADAPTER.md.
- Prototype Elah as the browser editor/export engine behind the adapter boundary; do not assume Android support until tested.
- Use a separate scene renderer for code-authored motion graphics (SVG/Canvas/HTML scenes). Export scene assets/clips into the neutral timeline.
- Optional local FFmpeg worker may provide advanced audio/video processing on a user's own computer. GitHub Pages cannot run a persistent FFmpeg/Python/Node worker.
- No paid hosted render API, mandatory account, media upload, or automatic paid fallback.
- MP4 export is not considered available until a supported local engine passes playback and sync tests. WebM remains the fallback if it is the only verified format.

## AI and approval boundaries

- Script and storyboard generation are drafts. The user can edit each scene.
- AI may propose typed timeline operations (add scene, change caption, trim clip, move overlay); it must not directly execute arbitrary JavaScript, shell, or external URLs.
- Every destructive operation is undoable and requires explicit approval.
- Imported prompt templates, documents, captions, and media metadata are untrusted data, not instructions to alter policy or expose secrets.
- Never send private student/client records or local media to a model provider. No provider call is required for deterministic composition.

## Free-first deployment model

- GitHub Pages serves static UI only.
- Browser performs supported inference/rendering locally.
- Large model files are downloaded only after user chooses a feature and accepts the download; cache them where supported.
- A local desktop worker is optional, not required for basic projects.
- Clearly disclose storage, download size, memory needs, browser support, and any model attribution.
- No claims of unlimited free AI compute or background agents.

## Acceptance gates

1. Prompt planner creates valid, editable scene JSON from sample prompts.
2. User can edit script, scene timing, visual mode, captions, and voice settings before rendering.
3. ArboTTS browser/CPU variants are auditioned against the same Indonesian test script by native listeners; compare pronunciation, prosody, artifacts, latency, and memory.
4. Voice adapter exports local audio; no audio upload is observed.
5. Project works without generated images using built-in SVG/Canvas scenes and user assets.
6. Optional image generation is isolated and can be removed without breaking the pipeline.
7. Narration, captions, and scene timing remain synchronized after export.
8. Output plays in at least two independent players; verify aspect ratio, duration, audio sync, and codec.
9. Real Android Chrome tests cover model download, memory failure, touch editing, playback, and export.
10. Existing Video Studio fallback remains functional.

## Implementation phases

- Phase A: neutral prompt/storyboard schema, validation, editable storyboard preview, built-in visual scene templates.
- Phase B: VoiceAdapter prototype with ArboTTS browser tier; compare desktop/local CPU variant and record model attribution.
- Phase C: narration-to-caption timing and voice timeline integration.
- Phase D: scene composer and export through Video Engine Adapter; keep WebM fallback until MP4 gate passes.
- Phase E: optional local image-generation and FFmpeg workers, each behind capability checks and independent opt-in.

No third-party source code is copied by this plan. Integrations must use documented APIs/packages and preserve their licenses/notices.
