import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const s=readFileSync("worker/src/index.js","utf8");
const c=readFileSync("worker/wrangler.toml","utf8");
const d=readFileSync("worker/README.md","utf8");
for(const x of ["RSASSA-PKCS1-v1_5","c.aud!==env.GOOGLE_CLIENT_ID","c.email_verified","env.OWNER_EMAIL","env.GEMINI_API_KEY","ALLOWED_ORIGIN","MAX_BODY","MAX_PROMPT","QUOTA_EXHAUSTED",'url.pathname==="/healthz"','url.pathname==="/v1/quota"','url.pathname==="/v1/llm"'])
 assert.ok(s.includes(x),"Missing contract: "+x);
assert.ok(!c.includes("GEMINI_API_KEY ="),"API key must not be stored in wrangler vars.");
assert.ok(d.includes("Belum dideploy")&&d.includes("Belum ada login UI"),"Deployment limitations must be disclosed.");
assert.ok(s.includes('!e.GOOGLE_CLIENT_ID.startsWith("ISI_")') && s.includes('!e.GEMINI_MODEL.startsWith("ISI_")'),"Placeholder credentials must fail closed.");
assert.ok(c.includes('GEMINI_MODEL = "ISI_MODEL_GRATIS_YANG_TERSEDIA"'),"Model selection must not be guessed.");
assert.ok(d.includes("human reviewer"),"Free-tier data policy must be disclosed.");
console.log("Kelasku Worker contract checks passed.");
