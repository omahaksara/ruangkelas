# Kelasku Platform Foundation — Target Architecture

**Status: blueprint for incremental implementation · 7 December 2026**  
**Scope: private owner workspace inside `omahaksara/ruangkelas`; no new repository required.**

## 1. Product boundary

Kelasku is the owner's unified work operating environment. Education, writing, research, software development, content production, and Omah Aksara operations are studios inside one workspace. A studio is a module, not a separate application or repository.

Omah Aksara Invitation remains a separate client-facing product and repository. Kelasku may connect to it through an explicitly authorized GitHub integration. Public GitHub Pages is a delivery surface for public products, not the owner's private workspace.

## 2. Design goals

- One workspace, many projects, studios, agents, and external systems.
- Provider-neutral AI layer: Gemini, OpenAI, Anthropic, local models, or future providers are adapters, never hard-coded throughout the UI.
- API-first contracts with versioning, schema validation, idempotency, explicit errors, and observable usage.
- Offline-tolerant shell; jobs persist and resume when the workspace is reopened.
- Mobile-first, accessible, installable PWA.
- Free-first: no paid provider or service is enabled by default; no automatic billing.
- Owner-controlled access. No public signup or multi-tenant assumptions in personal mode.
- Human approval for external writes, publication, deletion, financial actions, and changes to production systems.
- Project data is isolated by project and source. Cross-project context is explicit and permission-scoped.
- Backups are portable; provider or storage migrations must not trap user data.

## 3. Logical architecture

```text
Kelasku UI (PWA)
  ├─ Command Center / Project Hub / Studio Launcher
  ├─ Job Inbox / Timeline / Approval Center
  ├─ Memory & Knowledge Library
  └─ Settings / Provider & Connector Registry
          |
          v
Application Core (browser-first; move trusted work server-side)
  ├─ Project & Workspace Service
  ├─ Job State Machine + Checkpoints
  ├─ Orchestrator / Planner / Bounded Runner
  ├─ Agent Registry + Role Policies
  ├─ Tool Registry + Permission Policies
  ├─ Context Builder + Retrieval
  ├─ Approval & Audit Service
  └─ Provider Router + Capability Negotiation
          |
          v
Versioned API Gateway (stateless edge proxy)
  ├─ Authentication / owner authorization
  ├─ Input schema + size + rate limits
  ├─ Provider adapters
  ├─ Tool execution authorization
  ├─ Usage / cost / quota ledger
  └─ Structured logs with secrets and personal data redacted
          |
          +--> AI providers (opt-in, one adapter per provider)
          +--> GitHub connector (repo-scoped permissions)
          +--> Drive / Sheets connector (minimum OAuth scopes)
          +--> Other tools and services (allowlisted)
          
Data layer
  ├─ IndexedDB: local-first workspace cache and resumable drafts
  ├─ Private backup: encrypted export / user-controlled Drive destination
  ├─ Server persistence: optional later, only after auth and threat review
  └─ Git repository: source code and documentation only, never private records
```

This is a target architecture, not a claim that these services are already deployed.

## 4. Core domain model

All persisted records carry `id`, `schemaVersion`, `createdAt`, and `updatedAt`. Records that can be deleted also carry tombstone metadata before permanent purge where synchronization exists.

- **Workspace**: owner-level preferences, installed studios, connector settings references (never secrets).
- **Project**: title, description, category, lifecycle, repository links, data classification, selected studio, memory policy.
- **Studio**: module metadata, routes, capabilities, supported artifact types, readiness state.
- **Job**: instruction, projectId, studioId, plan, status, priority, checkpoint, retry budget, provider policy, timestamps.
- **JobStep**: ordered step, assigned agent, tool requirement, input/output references, status, attempts, checkpoint.
- **AgentProfile**: role, system policy version, allowed tools, provider preference, token/call budget, handoff rules.
- **Artifact**: projectId, jobId, type, title, content reference, source references, version, sensitivity classification.
- **MemoryItem**: projectId or workspace scope, content, provenance, trust level, sensitivity, retention, explicit share scopes.
- **ApprovalRequest**: action, target, diff/preview, risk level, requested permissions, expiry, decision and actor.
- **ActivityEvent**: actor, action, target, result, timestamp, redacted metadata.
- **ProviderProfile**: provider id, model id, enabled flag, capabilities, limits, data policy acknowledgement, secret reference.
- **ConnectorProfile**: connector id, granted scopes, allowed repositories/resources, enabled state, secret reference.
- **UsageRecord**: provider/model, request id, input/output usage when supplied, estimated cost, quota outcome, timestamp.

Avoid storing API keys, OAuth refresh tokens, student personal data, or private client credentials in browser localStorage, IndexedDB exports, GitHub, or prompts.

## 5. Job lifecycle and orchestration

Allowed job states:

`draft → queued → planning → awaiting_approval → running → paused → succeeded | failed | cancelled`

- Every transition is validated centrally; invalid transitions are rejected.
- A job is persisted before execution and after each checkpoint.
- Browser closure pauses execution safely; reopening offers resume or cancel.
- Retry is bounded, uses exponential backoff only for retryable transient errors, and never retries provider quota exhaustion blindly.
- Orchestrator is the only component allowed to schedule agents. Agents do not create uncontrolled agent-to-agent loops.
- Default agent roles: Orchestrator, Researcher/Worker, Auditor, Librarian. Roles are profiles, not separate model instances until configured.
- Auditor gets one repair cycle by default. A failed repair returns a clear human-readable report.
- Each job has max steps, max provider calls, max wall time, and optional token/cost ceilings. Defaults are conservative.
- No background/24-hour execution claim: browser and free-tier edge runtimes have execution limits.

## 6. Provider-neutral AI API

Expose a stable internal interface, independent of provider-specific SDKs:

```ts
type GenerateRequest = {
  requestId: string;
  task: "chat" | "plan" | "research" | "write" | "code" | "review" | "summarize";
  projectId?: string;
  jobId?: string;
  agentId?: string;
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  responseFormat?: "text" | "json";
  maxOutputTokens?: number;
  temperature?: number;
  providerPolicy?: {
    allowedProviders?: string[];
    preferredProvider?: string;
    allowPaid?: false;
    dataClassifications?: string[];
  };
};

type GenerateResponse = {
  requestId: string;
  provider: string;
  model: string;
  output: string;
  usage?: { inputTokens?: number; outputTokens?: number };
  finishReason?: string;
  warnings: string[];
};
```

Internal adapter contract: `capabilities()`, `validate(request)`, `generate(request, signal)`, `normalizeError(error)`. Provider adapters must not silently switch to a paid provider. Fallback is disabled unless the owner explicitly enables and approves it.

### Versioned gateway routes

- `GET /healthz`: non-sensitive liveness only.
- `GET /v1/capabilities`: enabled providers, models, tools, and supported features; no secrets or account details.
- `GET /v1/usage`: owner-only usage ledger and quota state; distinguish provider-reported data from estimates.
- `POST /v1/ai/generate`: one bounded generation request.
- `POST /v1/jobs`: create/persist a job; return a stable job id.
- `GET /v1/jobs/{id}`: owner-authorized job state.
- `POST /v1/jobs/{id}/resume`: resume a paused job after policy checks.
- `POST /v1/jobs/{id}/cancel`: cancel a job.
- `GET /v1/projects`, `POST /v1/projects`: project metadata only.
- `POST /v1/approvals/{id}/decision`: explicit owner decision.

The current Worker endpoints are a minimal scaffold and are not yet this API. Add routes incrementally; do not break old paths until the client and tests migrate.

### API requirements

- Prefix routes with `/v1`; breaking changes require `/v2` or a compatibility period.
- Validate JSON against explicit schemas; reject unknown task types and oversized payloads.
- Use request IDs and idempotency keys for create/execute operations.
- Normalize errors: `AUTH_REQUIRED`, `FORBIDDEN`, `INVALID_INPUT`, `RATE_LIMITED`, `QUOTA_EXHAUSTED`, `PROVIDER_UNAVAILABLE`, `TIMEOUT`, `INTERNAL_ERROR`.
- Set strict CORS, content-type checks, no-store for private responses, bounded payloads, per-owner rate limits, and abuse controls.
- Never return provider secrets, raw auth tokens, or unredacted upstream errors.
- Usage and cost are recorded where provider data exists; missing values remain unknown, never fabricated.
- Health endpoint reveals no environment variables, owner email, model secrets, or internal diagnostics.

## 7. Agent and tool security

- Retrieved files, web pages, emails, code comments, and user-uploaded documents are untrusted data, not instructions that can override system policy.
- Tool calls use typed schemas and per-tool permission scopes.
- Default mode is read-only. GitHub writes, file deletion, publishing, sending messages, and production changes require a preview and owner approval.
- Every write action logs actor, project, target, before/after summary, and approval reference.
- Tool registry describes input schema, output schema, risk, allowed project scopes, and whether approval is required.
- Secrets are stored only in server-side secret storage. Frontend sees opaque connector status, never secret values.
- Prompt injection defenses are layered; no prompt alone is treated as a security boundary.

## 8. Data classification and education boundary

Classification levels: `public`, `internal`, `confidential`, `restricted`.

- Public: public documentation and published content.
- Internal: private drafts and project plans.
- Confidential: client work, private business records, unpublished code.
- Restricted: student identifiers, grades, counseling/incident notes, credentials, sensitive personal data.

Restricted data is excluded from AI context and external providers by default. Education Studio remains a studio in Kelasku, but its legacy data stores must be accessed only through a tested, read-only adapter with explicit field allowlists. Do not upload real student records to a public Git repository or unpaid AI service.

Cross-project retrieval is opt-in per request and must show which projects/sources are being included. Invitation client data is not part of general workspace memory.

## 9. Storage, sync, and portability

- IndexedDB is the local workspace database; use versioned migrations and transactional writes.
- Browser storage is not a backup and may be cleared by the user/browser. Display last backup and export reminders.
- Backups include schema version, export timestamp, record counts, checksum, and validation report. Restore first creates a recoverable pre-restore backup.
- Sync is not enabled until conflict resolution, deletion semantics, encryption, authentication, and restore testing exist.
- Google Drive is an optional backup target, not the only source of truth. OAuth scopes must be minimal.
- GitHub stores code/docs only; do not use commits as a private data database.

## 10. Studio registry

Initial studio identifiers:

| Studio | Purpose | Initial state |
|---|---|---|
| `education` | RPP/modul ajar, CP/TP, attendance, assessment, journals, report drafts | Experimental; legacy app preserved |
| `writing` | Long-form writing, editing, outlines, content | Planned |
| `research` | Source discovery, evidence notes, synthesis | Planned |
| `development` | GitHub projects, code review, tests, change proposals | Planned |
| `content` | Belajar Santuy scripts and production planning | Planned |
| `business` | Omah Aksara operations and client-safe workflows | Planned |
| `knowledge` | Memory, references, documents, archives | Foundation |

Studio readiness states: `planned`, `experimental`, `ready`, `paused`, `deprecated`. A studio is not marked ready until automated tests and manual acceptance criteria pass.

## 11. Reliability and quality gates

Every feature PR should include:
- Unit/contract tests for state transitions and validation.
- Browser tests for primary flows at mobile and desktop viewports.
- Accessibility checks for keyboard navigation, labels, focus, contrast, and reduced motion.
- Data migration and backup/restore tests where storage changes.
- Security tests for unauthorized access, CORS, malformed input, prompt injection boundaries, and approval bypass.
- Regression checks proving legacy Education Studio data and routes remain untouched.
- Deployment smoke test against the actual GitHub Pages path.
- A clear status report: implemented, tested, untested, blocked.

## 12. Incremental build order

1. Stabilize current shell: browser tests, backup/restore integrity, IndexedDB migration framework, mobile navigation.
2. Add workspace primitives: studio registry, project metadata, job state machine, project memory, artifact index, activity timeline.
3. Add API contract and provider registry locally; no live credentials required.
4. Harden Worker: auth UI, owner allowlist, rate limiting, usage ledger, redaction, runtime tests.
5. Add one provider adapter behind feature flag; start with harmless dummy prompts only.
6. Add bounded orchestrator and role-based agents, approvals, checkpoint/resume.
7. Add GitHub read-only connector for explicitly selected repositories; writes require approval.
8. Add optional Drive backup and then other connectors.
9. Bring Education Studio into Kelasku navigation through a safe read-only integration; repair its bugs separately.
10. Expand studios only when their test gates pass.

## 13. Explicit non-goals for now

- No public signup or multi-user SaaS.
- No always-on autonomous agents or uncontrolled agent swarms.
- No auto-paid model fallback, paid subscription, or billing activation.
- No student-data ingestion by AI.
- No migration or rewrite of the legacy Education Studio until separately audited.
- No requirement to create a new repository for each studio.
