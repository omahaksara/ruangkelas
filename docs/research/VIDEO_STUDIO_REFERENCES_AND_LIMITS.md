# Video Studio — reference and implementation notes

Kelasku Video Studio is a standalone, static-browser module in this repository. It currently supports local video selection, aspect-ratio canvas preview, timed text overlays (popup, title, keyword, lower-third, quote, sticker), SRT/VTT import, caption styling, local project JSON backup, and WebM export using Canvas Capture + MediaRecorder.

## Automatic subtitles

The experimental transcription path captures the selected video's audio through Web Audio, then runs Transformers.js Automatic Speech Recognition with the multilingual `onnx-community/whisper-tiny` model. Inference is intended to run locally with WebGPU when available and WASM fallback. The model/runtime are downloaded from CDN/Hugging Face on first use; no video upload or paid API is configured. First-run download, device RAM/GPU, browser codec support, and processing time are constraints. This is not a guarantee of compatibility on every mobile device.

## Open-source references reviewed

- TSCaps: https://github.com/francozanardi/tscaps — useful browser editor, animated caption templates, agent-driven editing, local WebCodecs. Repository declares AGPL-3.0. Do not copy its implementation into Kelasku without an explicit AGPL compliance decision.
- OpenCut: https://github.com/floomhq/opencut — MIT-licensed programmatic video rendering and overlays. It uses React/Remotion and is better treated as a future rendering-engine reference than dropped into the current static shell.
- Browser Whisper: https://github.com/tanpreetjolly/browser-whisper — MIT package architecture for browser-side speech transcription; useful candidate if the current direct Transformers.js integration needs a more robust decoder.
- Transformers.js: https://github.com/huggingface/transformers.js — Apache-2.0 runtime used by the experimental browser transcription path.
- Whisper tiny ONNX model: https://huggingface.co/onnx-community/whisper-tiny — multilingual model for Transformers.js.

No third-party application source code was copied into this first implementation. The UI and overlay renderer are original Kelasku code. Re-evaluate third-party notices and licenses before adopting source files or vendoring a project.

## Known limits

- Export currently targets WebM through MediaRecorder, not MP4/H.264.
- Automatic transcription is experimental and relies on browser audio capture + model download.
- Word-level timing quality and language accuracy must be reviewed by the user before publication.
- There is no multi-track video/audio timeline, silence removal, b-roll search, beat sync, or autonomous editing agent yet.
- Test automation verifies source wiring and syntax; it does not replace real-device media tests.


Bahasa manual dikirim sebagai nama bahasa Whisper (`indonesian` atau `english`); mode deteksi otomatis tidak mengirim parameter bahasa. Pastikan pengguna mengoreksi hasil, terutama nama orang, istilah lokal, dan dialek.


## Additional editor and code-to-video engines reviewed (7 December 2026)

These projects solve different layers of the problem. They are candidates and references, not dependencies already installed in Kelasku.

- **Elah** — https://github.com/elahlabs/elah — Apache-2.0. Browser-native editor SDK with React timeline, WebGL2 preview, media management, MP4 export, and a framework-agnostic core. Its VideoSpec/HTML motion layer can turn code authored by an AI into editable timeline clips and keyframes. Strongest candidate to prototype as an embeddable editing/render engine, but it requires a React build integration; it cannot simply be pasted into the current static HTML page.
- **Cutline** — https://github.com/Aepzie/cutline — MIT. Full browser editor with a declarative JSON project model, multi-track timeline, trim/split/ripple editing, captions with word highlighting, keyframes, transitions, audio ducking, beat detection, local Whisper, browser MP4 export, server FFmpeg export, and an MCP server. Strongest reference for the full AI-operated editor architecture. Requires Node.js 22+, pnpm 10, and FFmpeg for server-side perception/export. Its MCP/server runtime cannot run on GitHub Pages alone.
- **HyperFrames** — https://github.com/heygen-com/hyperframes — Apache-2.0. HTML/CSS/JS-to-MP4 rendering framework; useful for code-generated motion graphics, title cards, animated overlays, reusable templates and AI-authored scenes. It is a CLI/runtime workflow, not by itself a mobile browser timeline editor; Node 22.19+ is stated in its repository.
- **Revideo** — https://github.com/midrender/revideo — MIT. TypeScript scene-based rendering engine with browser preview and headless rendering. Good for deterministic, AI-authored animations and explainers; less suitable as the primary hands-on timeline editor.
- **Motion Canvas** — https://github.com/motion-canvas/motion-canvas — MIT. Strong for educational explainers, diagrams, mathematical animations and motion graphics authored in TypeScript.
- **Remotion** — https://github.com/remotion-dev/remotion — source-available under the Remotion License, not OSI open source. Free use is available to eligible individuals and organizations up to three people; other commercial/automation scenarios have separate terms. Treat as an optional adapter, not the default engine for a strict free-first product. See https://www.remotion.dev/docs/license/faq and https://www.remotion.dev/docs/license/pricing.
- **Abekyo Editor** — https://github.com/abekyo/abekyo-editor — MIT, built on Remotion/Next.js. Useful reference for JSON-native projects, human-editable browser timeline, subtitles/BGM, and self-hosted MP4 rendering. It still inherits Remotion's license conditions and requires a Node server for rendering.
- **ffmpeg-skill** — https://github.com/kajisho5/ffmpeg-skill — MIT. Local agent toolset around FFmpeg/ffprobe for cutting, joining, silence removal, captions/karaoke, overlays, reframing, loudness and export checks. Excellent as an optional local automation backend, but requires FFmpeg and Python on the machine running it; it is not a GitHub Pages browser engine.
- **video-talkcraft** — https://github.com/Vincentwei1021/video-talkcraft — agent skill and Remotion-based recipe library for narration/explainer videos, with voiceover synchronization and motion recipes. Useful as a template/shot-recipe research source; audit its own license and third-party assets before reuse.
- **Scroll Craft** — https://github.com/nateherkai/scroll-craft — MIT agent skill for premium scroll-driven websites. It is not a general video editor or Remotion replacement. Its use of FFmpeg/Chrome is for encoding and verifying scroll-driven website experiences; optional AI asset generation can incur external cost.

### Recommended integration direction

1. Keep the current lightweight Video Studio as the existing WebM/local-browser fallback until a replacement passes real-device tests.
2. Build an isolated **Video Engine Adapter** boundary. The editor project remains a neutral JSON timeline; engines translate it into preview/export operations. Do not bind project data directly to one vendor's schema.
3. Prototype **Elah** first for browser-native editing and MP4 export. Validate mobile memory/codec support and React bundle size before adopting it.
4. Use **Cutline** as the reference for multi-track editing, typed edit operations, agent permissions, undo/redo, perception tools and export verification. Consider integrating selected MIT-licensed packages only after reviewing their dependency tree and boundaries; do not blindly embed its full monorepo.
5. Use **HyperFrames / Motion Canvas / Revideo / selected Remotion recipes** as a separate Motion Graphics Renderer for generated intros, animated text, popup callouts, lower thirds, charts, transitions and explainer scenes. Composite those scenes with user footage through the engine adapter.
6. Add **ffmpeg-skill** only as an opt-in local worker for heavier batch processing. Never make it a mandatory cloud dependency.
7. Do not adopt MotionForge at this stage: its own README labels the source preview as not audit-cleared/stable and says manual license clearance is incomplete.
8. No paid render APIs, hosted AI video generation, or automatic paid fallback. GitHub Pages remains the static UI host only; background rendering and MCP tools require a local or separately hosted runtime.

### Licensing and deployment guardrails

- Preserve each dependency's license and notices; MIT and Apache-2.0 still require attribution/license inclusion. AGPL-3.0 projects require a separate copyleft assessment before incorporation.
- Source availability does not equal OSI open source. Remotion's license must be checked against the actual owner/entity and distribution model.
- A GitHub Pages static site cannot execute Node/Python/FFmpeg server processes or durable background jobs. Browser-side engines can render locally where browser APIs/codecs/device memory permit; server rendering needs a runtime the owner controls.
- A model skill or recipe collection does not itself generate video. It guides an agent to author scenes; a renderer and media pipeline still need to execute them.
