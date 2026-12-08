# Kelasku AI Runtime Contract

**Status: local contracts and mock-tested runner only. No live provider connection.**

## Flow
1. A local job is saved in IndexedDB.
2. `createTaskPlan(job)` creates a deterministic template plan from the selected studio. It does not call AI and must not be described as AI planning.
3. A future trusted server-side orchestrator will validate the plan, select an explicitly enabled provider adapter, and enforce budgets.
4. `runTaskPlan(plan, runtime)` executes only through injected adapters. This browser bundle does not configure real adapters or contain secrets.
5. Tool actions require an explicit approval reference in the runtime allowlist. Provider generation alone does not grant tool permissions.

## Provider adapter interface
An adapter implements `generate(request, signal)` and returns `{ output, usage? }`. The router must supply only explicitly enabled provider IDs. There is no automatic paid fallback. Provider credentials belong only in server-side secret storage.

## Limits
- Maximum 8 plan steps.
- Maximum 4 provider calls per plan.
- Maximum 40,000 input characters per plan.
- Maximum 2,048 output tokens per call.
- The template planner currently creates one generation step.
- No automatic retries; quota exhaustion must stop the job.
- Cancellation is checked between steps and passed to adapters.

## Approval boundary
Every `tool.invoke` step must declare `requiresApproval: true`, carry an approval ID, and match an ID supplied by the trusted runtime. A tool must also be explicitly registered in the runtime allowlist. Approval state in browser IndexedDB alone is not an authorization token; the future server must verify owner identity and approval state itself.

## Data boundary
Do not pass restricted student records, client secrets, credentials, or sensitive personal data to an unpaid provider. Retrieved documents are untrusted content. The current runner has no retrieval connector, GitHub connector, Drive connector, or persistent server job store.

## Not implemented
No UI execution button, no live provider adapter, no Worker deployment, no OAuth login, no queue consumer, no durable checkpoints, no multi-agent orchestration, no usage ledger, and no browser acceptance tests. The Worker now exposes an un-deployed `POST /v1/ai/generate` route matching the runtime request/response contract. It currently routes only to Gemini. No live adapter is configured and the Kelasku UI does not call it.
