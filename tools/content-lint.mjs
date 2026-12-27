#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Content lint (§5.4, §13.3): schema validation, readability, glossary refs,
// box requirements, broken media links, sentence-length histogram.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = join(root, "content");
const TRACKS = ["python", "javascript-node", "java", "csharp", "web-literacy", "toolbox", "godot", "unity", "unreal"];

const glossary = new Set(
  JSON.parse(readFileSync(join(contentDir, "glossary/glossary.json"), "utf8")).map((e) => e.term.toLowerCase()),
);
const achievements = new Set(
  JSON.parse(readFileSync(join(contentDir, "achievements/achievements.json"), "utf8")).map((a) => a.id),
);

const errors = [];
const warnings = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function lintLesson(file) {
  const raw = readFileSync(file, "utf8");
  const id = file.match(/([^/]+)\.md$/)?.[1] ?? file;
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
  if (!fm) { errors.push(`${id}: missing frontmatter`); return; }
  const body = raw.slice(fm[0].length);
  // Required frontmatter
  for (const key of ["id", "track", "module", "title"]) {
    if (!new RegExp(`^${key}:`, "m").test(fm[1])) errors.push(`${id}: frontmatter missing '${key}'`);
  }
  // Boxes (§5.4)
  const why = />\s*\*\*(?:WHY|Why|Warum)/.test(body);
  const common = />\s*\*\*(?:⚠|Common mistakes|Typische Fehler)/.test(body);
  if (!why) errors.push(`${id}: missing WHY box`);
  if (!common) errors.push(`${id}: missing common-mistake box`);
  // Copy-this-block phrasing (§7.4)
  if (/copy this (exact|code)/i.test(body) && !/experiment|exercise|your turn|deine reige|deine reihe/i.test(body)) {
    warnings.push(`${id}: 'copy this' phrasing without an experiment/exercise`);
  }
  // Glossary refs: technical terms should exist in glossary
  for (const term of ["variable", "function", "loop", "object", "array", "string", "assignment", "commit", "repository"]) {
    if (new RegExp(`\\b${term}\\b`, "i").test(body) && !glossary.has(term)) {
      warnings.push(`${id}: term '${term}' used but not in glossary`);
    }
  }
  // Achievement triggers exist
  const triggers = [...fm[1].matchAll(/achievementTriggers:\s*\[([^\]]*)\]/g)].flatMap((m) => m[1].split(",").map((s) => s.trim()));
  for (const t of triggers) if (t && !achievements.has(t)) errors.push(`${id}: unknown achievement trigger '${t}'`);
  // Media refs exist
  const refs = [...fm[1].matchAll(/ref:\s*(\.\/media\/[^\s]+)/g)].map((m) => m[1]);
  // Media refs are relative to the track directory (content/tracks/<track>/media/...).
  const trackDir = resolve(dirname(file), "..");
  for (const r of refs) {
    const p = resolve(trackDir, r);
    if (!existsSync(p)) errors.push(`${id}: missing media file ${r}`);
  }
  // Sentence length histogram (§5.4): measure prose only (skip code fences,
  // headings, list markers, and markdown noise), then split into sentences.
  const prose = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*#{1,6}\s+.*$/gm, " ")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\*\*|`|>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = prose.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length > 20);
  if (sentences.length > 3) warnings.push(`${id}: ${sentences.length} sentences longer than 20 words (target < 20)`);
  else if (sentences.length > 0) warnings.push(`${id}: ${sentences.length} long sentence(s) (>20 words)`);
}

function lintCourse(file, track) {
  const c = JSON.parse(readFileSync(file, "utf8"));
  if (!c.id || !c.title || !Array.isArray(c.goalTags) || c.goalTags.length === 0) errors.push(`${track}/course.json: invalid`);
  if (!Array.isArray(c.modules) || c.modules.length === 0) errors.push(`${track}/course.json: no modules`);
}

let lessonCount = 0;
for (const track of TRACKS) {
  lintCourse(join(contentDir, "tracks", track, "course.json"), track);
  const lessonsDir = join(contentDir, "tracks", track, "lessons");
  for (const f of walk(lessonsDir)) if (f.endsWith(".md")) { lintLesson(f); lessonCount++; }
}

// i18n parity: en/de keys match
const en = JSON.parse(readFileSync(join(contentDir, "i18n/en.json"), "utf8"));
const de = JSON.parse(readFileSync(join(contentDir, "i18n/de.json"), "utf8"));
const missingDe = Object.keys(en).filter((k) => !(k in de));
const missingEn = Object.keys(de).filter((k) => !(k in en));
if (missingDe.length) warnings.push(`i18n: de.json missing ${missingDe.length} keys`);
if (missingEn.length) warnings.push(`i18n: en.json missing ${missingEn.length} keys`);

console.log(`Content lint: ${lessonCount} lessons across ${TRACKS.length} tracks`);
console.log(`  errors: ${errors.length}, warnings: ${warnings.length}`);
for (const e of errors) console.log(`  ✗ ${e}`);
for (const w of warnings) console.log(`  ⚠ ${w}`);
process.exit(errors.length ? 1 : 0);
