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
