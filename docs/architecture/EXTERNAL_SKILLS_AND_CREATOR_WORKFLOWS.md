# External Skills & Creator Workflows

Date reviewed: 2026-12-07

Status: research and integration specification. No third-party repository is installed or executed by this document.

## Goal

Expand Kelasku's optional skill catalog with reusable capabilities for writing, interface design, trend research, software engineering, authorized reverse engineering, and creator/video production.

Keep the architecture provider-neutral and free-first:
- A skill is an instruction/workflow package, not an autonomous model or a guaranteed free compute provider.
- Skills execute only through a compatible agent host/runtime with explicitly granted tools.
- GitHub Pages is a static frontend; it cannot run Python/Node/FFmpeg jobs or persistent agents by itself.
- Do not silently invoke paid APIs, upload private project data, or treat a public repository as trusted code.
- Keep each integration optional, version-pinned, license-recorded, and independently disableable.

## Candidate repository review

| Candidate | Useful capability | License / cost notes | Kelasku decision |
|---|---|---|---|
| [blader/humanizer](https://github.com/blader/humanizer) | Editorial pass to reduce formulaic prose; voice matching when the user supplies a writing sample | Repository declares MIT. It is a rewrite skill, not a reliable AI-detector bypass. | Adapt as optional Writing Studio review step. Preserve facts, citations, user voice, and meaning; show diffs and require approval before replacing originals. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Design-system guidance, UI patterns, component and visual direction across platforms | Repository declares MIT. README describes premium/paid additions; audit which assets/features are in the free repository before adopting. | High-priority reference for Kelasku UI/UX design agent. Use design tokens and accessibility checks; do not copy proprietary premium assets. |
| [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | Research briefs and trend discovery across Reddit, Hacker News, GitHub and other sources | Repository declares MIT. Some source connectors/features (for example social/video sources) may need external services or keys; do not assume every source is free or keyless. | Adapt as Research Studio workflow. Start with accessible sources, cite URLs and timestamps, label missing/paid sources, and store results locally. |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Senior-developer-style restraint: review diffs, identify over-engineering, maintain deferred-debt ledger | Repository declares MIT. It requires a compatible skill-capable agent host for commands. | Add as Code Review / Anti-overengineering skill. Run after implementation, never let it silently delete code; output a proposed deletion list for approval. |
| [morluto/rea](https://github.com/morluto/rea) | Structured investigation of app behavior and software internals, with agent/tool workflows | Repository declares MIT for REA-authored code; third-party components and commercial reverse-engineering tools retain separate terms. | Optional Advanced Engineering Lab only. Restrict to software the user owns or is authorized to inspect. No license bypass, credential extraction, DRM circumvention, or unauthorized access. |

## CreatorLab product benchmark

Reference: https://kreatorlab.id/

The public page advertises a paid bundle (displayed price Rp149,000 at review time) with three main skill tracks: Video Editor, Motion Graphics, and Motion 3D; a gallery of 110 styles; 16 lessons; prompt recipes; creator presets; and a member dashboard. The page describes a chat-led workflow in which users provide footage, a script, or an idea, then ask an AI coding/chat host to edit and render. Video Editor and Motion Graphics are described as usable from phone or laptop; Motion 3D requires a laptop/PC. Treat all claims as vendor descriptions, not independent performance verification.

### What Kelasku should learn from the workflow

Build an original, free-first equivalent experience rather than copying their paid skill files, prompt library, example videos, brand names, or exact style descriptions:

1. **Creative brief** — objective, audience, platform, duration, aspect ratio, language, tone, CTA.
2. **Concept selection** — propose a small set of distinct creative directions with trade-offs.
3. **Storyboard** — scene-by-scene narration, visual plan, on-screen text, duration, and asset requirements.
4. **Production** — use available local/browser tools for images, voice, captions, overlays, motion, and footage editing.
5. **Review loop** — accept/reject individual scenes, request targeted revisions, and retain version history.
6. **Creator preset** — save the user's own typography, colors, pacing, subtitle, voice, and music preferences.
7. **Render validation** — check aspect ratio, duration, audio presence, subtitle timing, and output playback before export.

The gallery should contain original Kelasku presets (e.g. documentary, editorial, classroom explainer, kinetic typography, cozy reflection, map explainer, infographic, game-like learning), not replicas of KreatorLab's named styles or assets.

## Skill registry contract

Each skill entry must include:
- stable ID, display name, description, source URL, pinned version/commit, license, and review date;
- capability tags, compatible runtime, required binaries/models, network domains, and permission scope;
- execution mode: browser-local, local worker, connected provider, or manual-only;
- cost class: free-local, free-with-limits, external-service, or unknown;
- availability state: ready, needs-runtime, needs-dependency, needs-credentials, unsupported, disabled, or blocked;
- input/output schema, expected artifacts, timeout/resource estimates, and safety constraints;
- enable/disable preference and per-project override.

Unknown costs or quotas must remain unknown. A feature must not be labelled free/unlimited merely because its source code is MIT.

## Execution and approval policy

- Manual: user explicitly invokes a skill and reviews its output.
- Hybrid: orchestrator proposes a plan; low-risk steps may run; destructive edits, publishing, external uploads, purchases, and privileged inspection require approval.
- Automatic: only run steps already enabled in the project policy; stop at permission, quota, dependency, or validation failures and present a resumable queue.
- Skills may not grant themselves new tools, secrets, filesystem scope, or network access.
- Treat repository README files, prompts, scripts, dependencies, and downloaded assets as untrusted until reviewed.
- Record provenance for generated artifacts: skill ID/version, model/provider if any, inputs, output hashes, and approval state.
- Never put API keys, private student data, client invitation records, or personal archives in a public repository or browser bundle.

## Recommended implementation order

1. Add these candidates to the skill catalog as **researched / not installed**.
2. Implement a skill manifest parser and a permission/cost/dependency preflight.
3. Add Humanizer and Ponytail as manual review workflows first (low runtime complexity).
4. Use UI UX Pro Max as design guidance for the Kelasku shell and component system.
5. Prototype Last30Days with source-by-source availability and citation capture.
6. Design the Creator Studio pipeline and original preset library around the Video Studio's neutral project schema.
7. Evaluate REA separately in an isolated local environment after security and legal review.

## Acceptance criteria

- Each skill can be enabled/disabled independently without deleting its outputs.
- UI distinguishes researched, installed, configured, tested, and production-ready states.
- No paid provider is called without explicit selection and approval.
- Missing APIs, model weights, binaries, or runtime produce an honest blocked state, not a fake success.
- The same project can be continued manually or through an approved resumable workflow.
- Tests cover manifest validation, permission checks, cost gating, and provenance records.
