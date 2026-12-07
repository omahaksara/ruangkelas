# Kelasku — Creative & Media Studio

Status: product architecture and module registration. This commit registers the studio in the workspace catalog; it does not claim that all creative engines are implemented.

## Product promise

One workspace takes a creator from an idea to a reviewed, exportable asset:

Idea → research → creative brief → script → storyboard → visual assets → narration → music/SFX → edit/motion → captions → quality check → export → publishing package.

The output is editable. The user can enter at any stage, skip stages, replace any generated asset, and switch between Manual, Hybrid, and Automatic operation.

## Studio workbenches

1. **Idea Lab** — idea capture, audience, content angle, hooks, series concepts, calendar, and trend references.
2. **Research Desk** — source discovery, evidence notes, fact checks, competitor and audience research. Every factual claim should retain its source and date.
3. **Script Studio** — short/long scripts, story, dialogue, explainer, ad copy, documentary narration, natural-language editing, pronunciation notes, and version comparison.
4. **Storyboard & Direction** — scene list, duration, narration, visual intent, on-screen copy, camera/motion direction, transitions, and sound cues.
5. **Illustration & Asset Lab** — uploaded media, original SVG/Canvas graphics, diagrams, thumbnails, posters, character sheets, product visuals, and optional local image models.
6. **Voice & Narrator** — voice selection, language, delivery, emotion, pacing, pronunciation dictionary, TTS, recorded voice import, and retakes.
7. **Music & Sound** — user-owned/licensed music, ambience, sound effects, intro/outro, ducking, fades, loudness, and mixing.
8. **Motion & Video** — scene composition, overlays, kinetic typography, captions, timeline, footage, transitions, and rendering.
9. **Publishing Desk** — platform variants, thumbnail, title, description, tags, CTA, transcript, and a manual publishing checklist. No auto-posting without a separate approved connector.

## Operating modes

- **Manual:** user invokes each workbench and approves each transition.
- **Hybrid:** AI proposes a production plan; approved low-risk tasks run; the user can take over any stage.
- **Automatic:** execute only enabled steps in the saved project policy. Pause for missing assets, external transmission, destructive changes, quota uncertainty, rights concerns, or failed quality checks.
- The mode is a workflow preference, not a claim that an autonomous background runtime exists. Without a connected execution runtime, Kelasku can prepare and save the plan but cannot continue working after the page closes.

## Shared project contract

Every workbench reads/writes a shared, versioned project manifest:
- identity: schemaVersion, projectId, title, createdAt, updatedAt;
- brief: goal, audience, platform, duration, language, aspectRatio, tone, CTA, references;
- research: source URL, title, publisher, published/retrieved dates, excerpt, claim links, verification state;
- script: versioned blocks with speaker, text, delivery, pronunciation, estimated duration;
- scenes: stable ID, frame range, narration block IDs, visual mode, asset references, on-screen text, motion preset, transition, sound cues;
- assets: ID, type, local reference, MIME, size, checksum, origin, license/permission, attribution, generated-by metadata;
- voice/audio: adapter/model/voice, language, rate, gain, fades, timing, and consent/rights metadata;
- captions: text, cue timing, optional word timing, style, speaker;
- edit: tracks, clips, transforms, keyframes, effects, transitions, and frame rate;
- export: dimensions, frame rate, container/codec, audio settings, validation report;
- approvals: action, scope, data leaving device, decision, timestamp.

Use stable IDs and frame-based timing. Do not store ephemeral object URLs as durable asset paths. Project JSON must remain portable and re-openable; media files are packaged or reselected with an explicit missing-asset report.

## Shared production graph

Each stage is a task node with:
- inputs and output schema;
- adapter and capability requirements;
- enabled/disabled state;
- execution mode and cost class;
- permissions and data classification;
- dependency graph;
- retry/resume policy;
- validation rules and human approval requirement.

If a stage is disabled, retain its existing artifact and skip new generation. If a dependency is missing, offer a manual or local alternative without silently switching to a paid service. The orchestrator must record task state and provenance.

## Agent roles

- Creative Director: interprets the brief and proposes concepts.
- Researcher: collects evidence and citations.
- Scriptwriter / Editor: writes and revises the script.
- Storyboard Artist: plans scenes and visual continuity.
- Illustrator / Designer: creates or arranges visual assets.
- Voice Director / Narrator: prepares narration and TTS settings.
- Music Director / Sound Designer: selects permitted music and sound.
- Video Editor / Motion Designer: assembles and animates the timeline.
- Quality Reviewer: checks claims, continuity, readability, audio, timing, rights, and export.
- Publisher: prepares platform metadata and checklist.

These are role definitions, not separate autonomous models. They may be handled by one connected model or by local tools. Never display a role as "working" unless a real task is executing.

## Asset and rights policy

- Prefer user-uploaded assets, original generated SVG/Canvas artwork, and clearly licensed materials.
- Track source and license/permission for every imported image, music track, font, model, and template.
- Do not assume a GitHub code license covers model weights, sample media, fonts, or external APIs.
- Never imitate a real person's voice without explicit permission; voice cloning is off by default.
- No unlicensed music scraping, DRM circumvention, impersonation, or automatic publication.
- Keep private drafts, client materials, student information, and personal archives local unless the user explicitly approves a disclosed transfer.

## Free-first execution policy

Execution modes:
- browser-local: Canvas, SVG, Web Audio, WebCodecs where supported;
- local-worker: optional user-controlled FFmpeg/Python/Node runtime;
- connected-provider: only explicitly configured and approved;
- manual: user-provided script, image, voice, music, or edit.

Cost classes:
- free-local, free-with-limits, external-service, unknown.
Unknown remains unknown. Show model download size, memory/storage needs, device compatibility, and any external quota limits when verified. Never call a paid provider as fallback.

## Quality gates

Before export, validate:
- all referenced assets resolve and have rights/permission metadata;
- scene durations and narration fit the timeline;
- subtitles are readable, correctly timed, and within safe areas;
- speech is intelligible and not clipped; music does not mask narration;
- output aspect ratio, frame rate, duration, and audio stream match the selected profile;
- claims with factual content have source references or are labelled as opinion/creative;
- preview/export can be opened and played back.

## Implementation sequence

1. Register Creative & Media Studio in the workspace catalog (this phase).
2. Add shared project manifest schema and migration/validation.
3. Build Idea → Script → Storyboard editor with manual save/export first.
4. Add visual asset manager and original built-in illustration templates.
5. Add VoiceAdapter and SoundAdapter contracts; test local models on target devices before enabling.
6. Connect Video Studio to the shared scene/project manifest.
7. Add production graph, resumable tasks, permissions, and approval gates.
8. Add export profiles and quality validation.
9. Add optional publishing connectors only after explicit user consent and platform policy review.

## Honest status

This specification and studio catalog entry do not install TTS, image-generation, music-generation, FFmpeg, or MP4 engines. Existing Video Studio remains a separate experimental browser editor until the shared project adapter is implemented. GitHub Pages is not a persistent worker or a background agent host.
