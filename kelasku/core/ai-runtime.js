export const RUNTIME_LIMITS = Object.freeze({ maxSteps: 8, maxProviderCalls: 4, maxInputChars: 40000, maxOutputTokens: 2048 });
const TASK_BY_STUDIO = Object.freeze({
  education: "write", writing: "write", research: "research", development: "code",
  content: "write", business: "plan", knowledge: "summarize"
});
const STEP_KINDS = Object.freeze(["provider.generate", "tool.invoke"]);

export function inferTask(studioId) {
  return TASK_BY_STUDIO[studioId] || "chat";
}

// Creates a transparent template plan, not an AI-generated plan.
export function createTaskPlan(job, options = {}) {
  if (!job || typeof job.instruction !== "string" || !job.instruction.trim() || job.instruction.length > 5000) {
    throw new TypeError("Instruksi pekerjaan tidak valid.");
  }
  const now = options.now || new Date().toISOString();
  const task = options.task || inferTask(job.studioId);
  if (!["chat", "plan", "research", "write", "code", "review", "summarize"].includes(task)) {
    throw new TypeError("Jenis tugas AI tidak dikenal.");
  }
  const providerId = options.providerId || null;
  return {
    id: options.id || job.id + "-plan",
    schemaVersion: 1,
    jobId: job.id,
    projectId: job.projectId || null,
    createdAt: now,
    status: "proposed",
    planner: "template",
    note: "Rencana template deterministik; belum dianalisis atau disetujui oleh model AI.",
    limits: { maxSteps: 1, maxProviderCalls: 1, maxInputChars: RUNTIME_LIMITS.maxInputChars, maxOutputTokens: RUNTIME_LIMITS.maxOutputTokens },
    steps: [{
      id: (options.id || job.id + "-plan") + "-step-1",
      kind: "provider.generate",
      task,
      providerId,
      input: job.instruction,
      requiresApproval: false,
      status: "pending"
    }]
  };
}

export function validateTaskPlan(plan) {
  if (!plan || typeof plan !== "object" || plan.schemaVersion !== 1 ||
      typeof plan.jobId !== "string" || !plan.jobId ||
      !Array.isArray(plan.steps) || plan.steps.length < 1 ||
      plan.steps.length > RUNTIME_LIMITS.maxSteps) return { ok: false, error: "INVALID_PLAN" };
  let providerCalls = 0;
  for (const step of plan.steps) {
    if (!step || !STEP_KINDS.includes(step.kind) || typeof step.id !== "string" || !step.id) return { ok: false, error: "INVALID_STEP" };
    if (step.kind === "provider.generate") {
      providerCalls++;
      if (!["chat", "plan", "research", "write", "code", "review", "summarize"].includes(step.task) ||
          typeof step.input !== "string" || !step.input.trim() || step.input.length > RUNTIME_LIMITS.maxInputChars) {
        return { ok: false, error: "INVALID_STEP" };
      }
    }
    if (step.kind === "tool.invoke" && (typeof step.tool !== "string" || !step.tool || step.requiresApproval !== true)) {
      return { ok: false, error: "APPROVAL_REQUIRED" };
    }
  }
  if (providerCalls > RUNTIME_LIMITS.maxProviderCalls) return { ok: false, error: "CALL_BUDGET_EXCEEDED" };
  return { ok: true };
}

export async function runTaskPlan(plan, runtime = {}) {
  const validation = validateTaskPlan(plan);
  if (!validation.ok) throw new Error(validation.error);
  if (!runtime || !Array.isArray(runtime.enabledProviders) || !runtime.adapters || typeof runtime.adapters !== "object") {
    throw new Error("RUNTIME_NOT_CONFIGURED");
  }
  const outputs = [];
  let providerCalls = 0;
  for (const step of plan.steps) {
    if (runtime.signal?.aborted) throw new Error("CANCELLED");
    if (step.kind === "provider.generate") {
      if (!step.providerId || !runtime.enabledProviders.includes(step.providerId)) throw new Error("PROVIDER_NOT_ENABLED");
      if (runtime.allowPaid === true) throw new Error("PAID_FALLBACK_FORBIDDEN");
      if (++providerCalls > RUNTIME_LIMITS.maxProviderCalls) throw new Error("CALL_BUDGET_EXCEEDED");
      const adapter = runtime.adapters[step.providerId];
      if (!adapter || typeof adapter.generate !== "function") throw new Error("PROVIDER_ADAPTER_UNAVAILABLE");
      const result = await adapter.generate({
        requestId: plan.id + ":" + step.id,
        task: step.task,
        projectId: plan.projectId,
        jobId: plan.jobId,
        messages: [{ role: "user", content: step.input }],
        maxOutputTokens: RUNTIME_LIMITS.maxOutputTokens,
        providerPolicy: { allowPaid: false }
      }, runtime.signal);
      if (!result || typeof result.output !== "string") throw new Error("INVALID_PROVIDER_RESPONSE");
      outputs.push({ stepId: step.id, provider: step.providerId, output: result.output, usage: result.usage || null });
    } else {
      if (step.requiresApproval !== true || !step.approvalId ||
          !Array.isArray(runtime.approvedApprovalIds) || !runtime.approvedApprovalIds.includes(step.approvalId)) {
        throw new Error("APPROVAL_REQUIRED");
      }
      const tool = runtime.tools?.[step.tool];
      if (typeof tool !== "function") throw new Error("TOOL_NOT_ALLOWLISTED");
      const result = await tool(step.input, { projectId: plan.projectId, jobId: plan.jobId, signal: runtime.signal });
      outputs.push({ stepId: step.id, tool: step.tool, output: result });
    }
  }
  return { planId: plan.id, jobId: plan.jobId, status: "succeeded", outputs, providerCalls };
}
