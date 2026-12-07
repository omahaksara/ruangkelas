import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(path, "utf8");
const html = read("kelasku/index.html");
const app = read("kelasku/app.js");
const storage = read("kelasku/storage.js");
const sw = read("kelasku/service-worker.js");
const manifest = JSON.parse(read("kelasku/manifest.json"));

for (const path of ["kelasku/styles.css", "kelasku/icon.svg", "kelasku/README.md"]) {
  assert.ok(existsSync(path), `Missing shell asset: ${path}`);
}
assert.equal(manifest.start_url, "./");
assert.equal(manifest.scope, "./");
assert.ok(html.includes('type="module" src="./app.js"'));
assert.ok(html.includes('rel="manifest" href="./manifest.json"'));
for (const id of ["commandForm", "projectForm", "projectList", "jobList", "exportButton", "importButton", "importFile"]) {
  assert.ok(html.includes(`id="${id}"`), `Missing UI element: ${id}`);
}
for (const feature of ["saveCommand", "exportBackup", "importBackup", "validateBackup", "downloadBlob"]) {
  assert.ok(app.includes(feature), `Missing feature: ${feature}`);
}
assert.ok(app.includes("ids.has(item.id)"), "Backup restore must reject duplicate record IDs.");
assert.ok(app.includes("window.setTimeout(() => URL.revokeObjectURL(url), 1500)"), "Downloads must not revoke their object URL immediately.");
assert.ok(storage.includes('"kelasku-workspace"'));
assert.ok(storage.includes('["projects", "jobs", "activity"]'));
assert.ok(storage.includes("function transactionDone"), "IndexedDB completion handlers must be registered before requests.");
assert.ok(storage.includes("await Promise.all([requestResult"), "Reads and writes must wait for transaction completion.");
assert.ok(!app.includes("ruangkelas-"), "Kelasku app must not access RuangKelas storage keys.");
assert.ok(!storage.includes("ruangkelas-"), "Kelasku storage adapter must not access RuangKelas storage keys.");
assert.ok(sw.includes("SHELL_FILES"));
assert.ok(sw.includes("shellUrls.has(url.href)"), "Service worker must cache only explicitly listed shell files.");
assert.ok(sw.includes("if (!shellUrls.has(url.href)) return;"), "Service worker must ignore all non-shell requests.");
console.log("Kelasku static foundation checks passed.");
