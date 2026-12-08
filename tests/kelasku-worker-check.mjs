import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const s=readFileSync("worker/src/index.js","utf8");
const c=readFileSync("worker/wrangler.toml","utf8");
const d=readFileSync("worker/README.md","utf8");
for(const x of ["RSASSA-PKCS1-v1_5","c.aud!==env.GOOGLE_CLIENT_ID","c.email_verified","env.OWNER_EMAIL","env.AI.run","AI_MODEL","ALLOWED_ORIGIN","MAX_BODY","MAX_PROMPT","QUOTA_EXHAUSTED",'url.pathname==="/healthz"','url.pathname==="/v1/quota"','url.pathname==="/v1/llm"','url.pathname==="/v1/ai/generate"','const AI_TASKS = new Set'])
 assert.ok(s.includes(x),"Missing contract: "+x);
assert.ok(!c.includes("GEMINI_API_KEY")&&!c.includes("GOOGLE_API_KEY"),"No provider API key should be required.");
assert.ok(c.includes('[ai]')&&c.includes('binding = "AI"'),"Workers AI binding must be declared.");
assert.ok(d.includes("10.000 Neurons per hari")&&d.includes("Zero Data Retention"),"Free allocation and model privacy status must be documented.");
assert.ok(s.includes('!e.GOOGLE_CLIENT_ID.startsWith("ISI_")') && s.includes('!e.AI_MODEL.startsWith("ISI_")'),"Placeholder configuration must fail closed.");
assert.ok(s.includes("input.providerPolicy?.allowPaid===true"),"Gateway must reject paid fallback requests.");
assert.ok(s.includes('["user","assistant"].includes(message.role)'),"Gateway must reject caller-supplied system roles.");
assert.ok(s.includes("MAX_AI_INPUT"),"Gateway must bound normalized input size.");
assert.ok(d.includes("/v1/ai/generate"),"Worker docs must describe the provider-neutral generation endpoint.");
console.log("Kelasku Worker contract checks passed.");
