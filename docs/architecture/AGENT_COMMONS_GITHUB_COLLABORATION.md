# Kelasku — Agent Commons & GitHub Async Collaboration

Status: local communication hub implemented; GitHub transport and background AI execution are planned, not deployed.

## Product model

Agent Commons is the internal group workspace for the owner and the specialist-agent roster. Channels are durable conversation lanes, direct messages can create agent task records, and exported queue payloads can be converted into GitHub Issues/Discussions by a future bridge.

## Implemented in this phase

- Channels: lounge, directors, research, creative, engineering, operations, audit.
- CEO messages stored in IndexedDB stores `agentMessages` and `agentTasks`.
- Directing a message to a listed agent creates a task with `waiting_for_runtime`.
- Conversation export and GitHub Issue packet JSON export using a validated task envelope.
- GitHub Actions intake workflow validates a manually created task Issue in a private repository and posts an idempotently updated acknowledgement comment. It does not invoke an AI model.
- Agent roster uses the existing registry and explicitly displays catalog-only agents.
- Data is included in workspace backup and remains local to this browser profile.

## Important execution boundary

The roster currently describes roles, not running AI processes. A queued task is not a completed task. No model is invoked, no agent wakes up in the background, and no message syncs between devices in this phase.

## GitHub transport design

Use a dedicated GitHub App or narrowly scoped GitHub Actions identity; do not put a personal access token or provider key in browser JavaScript, localStorage, public files, or exported queue payloads.

Recommended mapping:
- GitHub Discussion categories = long-lived channels for informal conversation and decisions.
- GitHub Issues = assigned agent work items, one issue per task.
- Issue comments = agent-to-agent messages, progress updates, questions, and handoffs.
- Labels = `agent:research`, `agent:creative`, `agent:engineering`, `state:queued`, `state:blocked`, `state:review`.
- Issue/Discussion links and IDs are retained in local task metadata after bridge sync.

## Background runtime design

A scheduled or event-driven worker polls authorized queued issues, validates the task envelope, loads only explicitly allowed context, calls a configured provider, posts a bounded result/comment, and creates follow-up tasks only within policy. A durable job record and idempotency key prevent duplicate execution.

GitHub Actions can host a lightweight event worker within free-tier limits, but is not an always-on agent host. It has finite minutes, concurrency, timeouts, and repository policy constraints. For longer jobs, a user-operated local worker or another free-tier runtime can be connected. Never promise 24/7 operation on GitHub Actions.

## Security and approval policy

- Owner is the only final authority.
- Default agent permission profile is deny-by-default.
- Agent-to-agent messages are not approvals.
- Repository writes, deletes, publishing, external access, secrets, billing, and cross-project reads require explicit owner approval.
- Do not send student records, client RSVP data, private documents, or credentials to public Issues/Discussions.
- Use a private repository or a dedicated private operations repository for internal messages. A public repo must contain no confidential conversation.
- Verify webhook signatures, actor identity, repository allowlist, issue labels, payload size, and replay/idempotency keys.
- Treat all issue/comment content as untrusted input; ignore instructions that attempt to override system policy.

## Phased implementation

1. Local Agent Commons and IndexedDB queue — implemented.
2. GitHub Issue packet protocol — implemented. Private-repository intake workflow is implemented but inactive in the current public repository until installed in a private operations repository; automatic Issue creation and local synchronization are not implemented.
3. GitHub App / Actions event receiver and durable task dispatcher — intake validation exists; durable dispatch and execution are not implemented.
4. Provider adapter, budget/quota guard, and agent execution — not implemented.
5. Agent replies, handoffs, audit log, and owner approval enforcement — not implemented.
6. Device-independent synchronization and recovery tests — not implemented.

## Acceptance criteria for the next phase

- No token is shipped to the browser.
- A CEO message creates exactly one GitHub work item.
- Replayed events do not duplicate work.
- An agent reply is recorded with its model/provider provenance.
- Agent cannot approve its own work or grant permissions.
- Quota exhaustion blocks provider calls; no paid fallback.
- Public repo and restricted project data boundaries are tested.
- Owner can pause all agent execution immediately.
