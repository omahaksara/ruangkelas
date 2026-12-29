import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const app = await readFile('assets/app.js', 'utf8');
const curriculum = await readFile('assets/kurikulum-kelas6.js', 'utf8');
const html = await readFile('index.html', 'utf8');

new vm.Script(app, { filename: 'assets/app.js' });
new vm.Script(curriculum, { filename: 'assets/kurikulum-kelas6.js' });

const inlineScripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());
for (const [index, source] of inlineScripts.entries()) {
  new vm.Script(source, { filename: `index.html:inline-script-${index + 1}` });
}

for (const id of ['studentForm', 'attendanceBody', 'journalForm', 'reportCardBody', 'curriculumOverview']) {
  assert(html.includes(`id="${id}"`), `Required application region #${id} is missing from index.html.`);
}

console.log(`RuangKelas static validation passed: app.js, curriculum dataset, ${inlineScripts.length} inline scripts, and core page regions.`);
