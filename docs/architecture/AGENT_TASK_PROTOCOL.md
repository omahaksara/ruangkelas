# Agent Task Protocol v1

This document defines the safe handoff format between Kelasku Agent Commons and a private GitHub operations repository.

## Envelope

Each task carries: schema, stable task ID, channel, title, body, assignee ID/name, created timestamp, permission profile, lifecycle status, privacy class, and owner-approval policy.

Allowed channels: lounge, direksi, research, creative, engineering, operations, audit.

Allowed permission profiles: deny_by_default, read_only, draft_only, approval_required. Agents never receive owner authority and cannot approve their own work.

Allowed statuses: waiting_for_runtime, queued, in_progress, blocked, needs_owner_approval, completed, failed.

## GitHub representation

One task maps to one Issue. The issue body contains a marker and a fenced JSON envelope. Comments represent progress and handoffs. A deterministic idempotency key is derived from the task ID so a future bridge can avoid duplicate Issues.

## Privacy boundary

The envelope is classified internal-only. It must only be sent to a private repository chosen by the owner. Do not put student records, client RSVP data, private source documents, personal contact details, credentials, or provider tokens in Issues or comments. The marker is not a security boundary: private-repository access controls remain mandatory.

## Worker rules

A future worker must verify repository allowlist, issue marker, schema, task ID, allowed agent ID, permission profile, and replay/idempotency state. Issue/comment text is untrusted input. Agent output is a draft unless explicitly approved. No task can grant itself new permissions. No secret or token may be written into an issue, comment, artifact, log, or browser storage.

## Current implementation status

The browser app can create a validated Issue packet for export. It does not yet create GitHub Issues automatically, sync comments, invoke an AI model, or run agents in the background. Those require a private-repository bridge with protected credentials and a separately configured runtime.
