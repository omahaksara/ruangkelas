import assert from "node:assert/strict";
import { createCreativeProject, makeScene, scriptToScenes, validateCreativeProject } from "../kelasku/core/creative-project.js";
import { createSceneIllustration } from "../kelasku/core/creative-illustrations.js";

const project = createCreativeProject({ title: "Uji Studio", idea: "Cerita literasi" });
assert.equal(project.title, "Uji Studio");
assert.equal(project.schemaVersion, 1);
assert.ok(Array.isArray(project.assets));
assert.ok(project.audio && typeof project.audio.soundNotes === "string");

const scenes = scriptToScenes("Hook pembuka.\n\nAdegan kedua menjelaskan masalah.\n\nPenutup cerita.");
assert.equal(scenes.length, 3);
assert.ok(scenes.every(scene => scene.durationSeconds > 0 && scene.id));
project.scenes = scenes;
assert.equal(validateCreativeProject(project), project);

const manual = makeScene({ narration: "Uji adegan" }, 4);
assert.equal(manual.order, 5);
assert.equal(manual.narration, "Uji adegan");

const svg = createSceneIllustration({ narration: "Anak membaca buku", onScreenText: "Belajar & tumbuh <bersama>" }, 0, "storybook");
assert.ok(svg.startsWith("<svg "));
assert.ok(svg.includes("Belajar &amp; tumbuh &lt;bersama&gt;"));
assert.ok(svg.includes("KELASKU · SCENE 01"));

const invalid = structuredClone(project);
invalid.scenes[0].durationSeconds = 0;
assert.throws(() => validateCreativeProject(invalid), /Durasi adegan tidak valid/);

console.log("Creative Studio contracts passed.");
