# Video Engine Adapter — integration contract

Status: design gate / prototype plan. This document does not install Elah or replace the existing Video Studio.

## Why an adapter exists

Kelasku currently has a static HTML/Canvas/MediaRecorder Video Studio. Elah is a React + TypeScript SDK with a frame-based timeline, WebCodecs playback, WebGL2 rendering and browser MP4 export. The two are not drop-in compatible. The adapter keeps Kelasku's project format and user data independent from any one rendering engine.

Elah references:
- Repository: https://github.com/elahlabs/elah
- Installation: https://www.elah.dev/docs/installation
- License: Apache-2.0

## Non-negotiable constraints

1. Keep `kelasku/video-studio.html`, `.css`, and `.js` working as the fallback until the prototype passes the acceptance gates below.
2. Do not make a React migration of the Kelasku shell a prerequisite. Mount a separately built editor application at a dedicated route or iframe boundary.
3. No paid API, hosted render service, mandatory login, or upload of user media. Browser rendering must remain local.
4. Do not persist temporary `blob:` URLs in project JSON or IndexedDB. A project stores media metadata and a relink hint; the user reselects the source after reload unless a deliberate local-blob persistence layer is implemented.
5. Never silently discard unsupported clips, fonts, effects, captions, or audio. Show an import warning and preserve the original neutral project.
6. Use integer frame positions in the neutral timeline. Convert seconds only at import/export boundaries.
7. Keep user approval before destructive edits, replacing source media, or overwriting an exported file.

## Neutral project model (v1)

The Kelasku project is the source of truth. Engine-specific project documents are derived, disposable build artifacts.

- `schemaVersion`: integer, initially 1.
- `fps`: integer, default 30.
- `canvas`: width, height, aspect ratio.
- `assets[]`: stable id, media kind, original filename, MIME type, byte size, duration frames, dimensions, and optional user relink hint. Never include credentials or raw file contents.
- `tracks[]`: stable id, kind (video, audio, subtitle, graphics), name, order, mute/visibility/lock flags.
- `clips[]`: stable id, asset reference or generated content, track id, start frame, source in/out frames, duration frames, layer order, transform, opacity, and optional effects.
- `captions[]`: stable id, start/end frame, text, optional word timings, style token, and language.
- `exportProfile`: container, codec, dimensions, fps, audio settings and quality preset.
- `history`: optional bounded undo metadata; never rely on it as the only copy of edits.

Validation rules: ids must be unique; all frame values must be finite non-negative integers; end must exceed start; asset references must resolve; clip duration must agree with source range unless a speed transform explicitly changes it.

## Adapter boundary

Define a small engine-neutral interface before integrating any SDK:

- `capabilities()` reports supported codecs, browser APIs, track types, effects, export formats and known limitations.
- `importProject(neutralProject, sourceFiles)` validates and maps the neutral model to an engine document.
- `exportProject(engineDocument)` maps supported edits back to the neutral model.
- `mount(container, project, callbacks)` creates the editor without coupling the rest of Kelasku to React internals.
- `exportVideo(project, profile, onProgress)` returns a Blob and structured diagnostics; it must not auto-upload.
- `dispose()` releases workers, decoders, object URLs, audio nodes and GPU resources.

The first prototype should implement only capability detection, local source selection, one video clip, one audio clip, one text/caption layer, trim/split, save/load neutral JSON, and MP4 export. Do not start with AI features or a full effects catalogue.

## Elah integration approach

1. Build a standalone Vite + React + TypeScript app in a new isolated directory (not a rewrite of `kelasku/`).
2. Pin exact compatible versions of `@elah/editor`, `@elah/core`, `@elah/react`, `@elah/timeline`, `react`, `react-dom`, and `lucide-react`; commit the lockfile and retain Apache-2.0 notices.
3. Follow Elah's documented Vite worker configuration: `worker.format = 'es'`; exclude Elah packages and `mediabunny` from dependency pre-bundling. Verify the actual package's current exports before coding against undocumented APIs.
4. Serve it as a separately built static route under the Kelasku site. Keep the existing static shell and current Video Studio links intact.
5. Exchange only validated neutral project JSON and explicit user-selected File objects across the boundary. Never pass a source file through a remote API.
6. Keep the existing local WebM editor available as a fallback link until the MP4 editor passes tests on supported desktop and Android Chrome devices.

## Acceptance gates before promotion

- Build: clean reproducible install from the committed lockfile; production build succeeds; no missing worker chunks or runtime import errors.
- Privacy: network inspection confirms media bytes are not uploaded; only expected package/model downloads occur.
- Editing: import/relink, play/pause/seek, trim, split, move, text/caption edit, save, reload, and export all work on local sample media.
- Export: generated MP4 opens in at least two independent players; duration, frame rate, audio sync, aspect ratio and orientation are checked.
- Memory: test a short 1080p clip and a longer 1080p clip; handle allocation failures with a clear message and no tab crash.
- Mobile: test on Android Chrome with a real device, portrait and landscape, touch timeline, file picker, background/foreground switching, and export. Do not infer mobile support from desktop emulation.
- Accessibility: keyboard focus, labels, readable controls, and a non-drag alternative for essential timeline operations.
- Regression: existing WebM Video Studio still opens and exports after the prototype is added.

If a gate fails, keep Elah as an optional desktop experiment and do not replace the current editor.

## What remains separate

- AI editing/orchestration: requires typed operations, a permission boundary, a review/approval step, and undoable transactions. An editor SDK alone is not an autonomous agent.
- Transcription: keep the current local Whisper experiment as a separate service/adapter; validate timing and language before inserting captions.
- Heavy perception and batch processing: optional local worker (for example FFmpeg) only. GitHub Pages cannot run persistent Node/Python/FFmpeg processes.
- Motion graphics: code-authored scenes can be a separate renderer later. They should export neutral clips/assets into the timeline rather than replacing the editor's project model.

## Current truth

Elah's documentation lists Chromium 108+, WebCodecs and WebGL2 for the full browser editor/export path, with partial Firefox support. That is a capability requirement, not a guarantee that every Android device or media codec will work. MP4 export must be tested on the target device before the feature is advertised as available.
