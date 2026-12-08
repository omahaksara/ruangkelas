import test from "node:test";
import assert from "node:assert/strict";
import { createAIRuntime, RuntimeError, validateLocalEndpoint } from "../runtime/ai-runtime.mjs";
import { planTask, approvePlan, createOrchestrator } from "../runtime/agent-orchestrator.mjs";

test("manual provider is default and returns a handoff prompt", async () => {
  const runtime = createAIRuntime();
  const result = await runtime.generate({ system: "Role", prompt: "Do work" });
  assert.equal(result.mode, "handoff");
  assert.match(result.text, /Do work/);
  assert.equal(runtime.capabilities.toolExecution, false);
});

test("Ollama endpoint rejects non-local hosts", () => {
  assert.throws(() => validateLocalEndpoint("http://192.168.1.2:11434"), e => e instanceof RuntimeError && e.code === "LOCAL_ONLY");
  assert.equal(validateLocalEndpoint("http://127.0.0.1:11434"), "http://127.0.0.1:11434");
});

test("model calls require explicit consent", async () => {
  const runtime = createAIRuntime({ provider: "ollama", ollama: { model: "llama3.2" } });
  await assert.rejects(runtime.generate({ prompt: "test" }), e => e.code === "CONSENT_REQUIRED");
});

test("task planning routes engineering work and requires CEO approval", async () => {
  const plan = planTask({ title: "Perbaiki API runtime", goal: "Audit integrasi dan bug" });
  assert.equal(plan.state, "draft");
  assert.equal(plan.steps[0].agent, "chief-of-staff");
  assert.ok(plan.steps.some(s => s.agent === "engineering"));
  const runtime = createAIRuntime();
  const office = createOrchestrator(runtime);
  await assert.rejects(office.runStep(plan, 1, "", { approved: true }), e => e.code === "PLAN_NOT_APPROVED");
  const approved = approvePlan(plan);
  const output = await office.runStep(approved, 1, "", { approved: true });
  assert.equal(output.mode, "handoff");
});

test("unknown agent roles are rejected", () => {
  assert.throws(() => planTask({ title: "x", goal: "y", requestedAgents: ["root"] }), e => e.code === "UNKNOWN_AGENT");
});
