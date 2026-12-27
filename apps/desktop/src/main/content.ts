// SPDX-License-Identifier: MIT
// Content loading (main process): reads the content/ dir from the repo (dev) or
// from the packaged app (prod), validates against content-schema, returns typed
// data to the renderer. Fails loudly on invalid content (§4.3).
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLesson, buildCourse, parseLessonFile, type LoadResult } from "../shared/content-loader.js";
import { validate, schemas } from "@commitadel/content-schema";

const __dirname = dirname(fileURLToPath(import.meta.url));
const candidates = [
  join(process.resourcesPath, "content"), // packaged extraResource
  join(__dirname, "../../content"),       // app-local dist/main → app content (if bundled)
  join(process.cwd(), "content"),         // dev from repo root
  join(process.cwd(), "../content"),      // dev from apps/desktop
  join(process.cwd(), "../../content"),   // dev from apps/desktop → repo root
];

function findContentDir(): string | null {
  for (const c of candidates) if (existsSync(c)) return c;
  return null;
}

const TRACKS = ["python", "javascript-node", "java", "csharp", "web-literacy", "toolbox", "godot", "unity", "unreal"];

export function loadContent(): LoadResult {
  const root = findContentDir();
  const result: LoadResult = { lessons: [], courses: [], errors: [], warnings: [] };
  if (!root) { result.errors.push("content/ directory not found"); return result; }
  for (const track of TRACKS) {
    const trackDir = join(root, "tracks", track);
    const courseFile = join(trackDir, "course.json");
    if (existsSync(courseFile)) {
      try { result.courses.push(buildCourse(JSON.parse(readFileSync(courseFile, "utf8")))); }
      catch (e) { result.errors.push(`course ${track}: ${(e as Error).message}`); }
    } else {
      result.warnings.push(`track ${track}: course.json missing`);
    }
    const lessonsDir = join(trackDir, "lessons");
    if (existsSync(lessonsDir)) {
      const files = readdirSync(lessonsDir).filter((f) => f.endsWith(".md"));
      const simpleFiles = files.filter((f) => f.endsWith(".simple.md"));
      for (const file of files.filter((f) => !f.endsWith(".simple.md"))) {
        try {
          const raw = parseLessonFile(join(lessonsDir, file), readFileSync(join(lessonsDir, file), "utf8"));
          result.lessons.push(buildLesson(raw));
        } catch (e) { result.errors.push(`lesson ${track}/${file}: ${(e as Error).message}`); }
      }
      // Attach simple variants (§5.5) to their base lesson.
      for (const file of simpleFiles) {
        try {
          const text = readFileSync(join(lessonsDir, file), "utf8");
          const raw = parseLessonFile(join(lessonsDir, file), text);
          const meta = raw.frontmatter as { id?: string };
          const base = result.lessons.find((l) => l.meta.id === meta.id);
          if (base) {
            base.simple = { lang: (raw.frontmatter as { lang?: string }).lang ?? "de", title: (raw.frontmatter as { title?: string }).title ?? base.meta.title, body: raw.body };
          } else {
            result.warnings.push(`${track}/${file}: no base lesson for simple variant`);
          }
        } catch (e) { result.errors.push(`lesson ${track}/${file}: ${(e as Error).message}`); }
      }
    }
  }
  // Chapter checkpoints (§7.2)
  for (const track of TRACKS) {
    const cpDir = join(root, "tracks", track, "checkpoints");
    if (!existsSync(cpDir)) continue;
    for (const file of readdirSync(cpDir).filter((f) => f.endsWith(".json"))) {
      try {
        const data = JSON.parse(readFileSync(join(cpDir, file), "utf8"));
        const v = validate(schemas.checkpoint, data);
        if (!v.ok) throw new Error(v.errors.map((e) => `${e.instancePath} ${e.message}`).join("; "));
        (result as unknown as { checkpoints: unknown[] }).checkpoints = ((result as unknown as { checkpoints?: unknown[] }).checkpoints ?? []).concat([data]);
      } catch (e) { result.errors.push(`checkpoint ${track}/${file}: ${(e as Error).message}`); }
    }
  }
  // Cheat sheets (§5.8)
  (result as unknown as { cheatSheets: { track: string; title: string; body: string }[] }).cheatSheets = [];
  for (const track of TRACKS) {
    const f = join(root, "tracks", track, "cheat-sheet.md");
    if (!existsSync(f)) continue;
    const raw = readFileSync(f, "utf8");
    const title = /title:\s*"?([^"\n]+)"?/.exec(raw)?.[1] ?? track;
    (result as unknown as { cheatSheets: { track: string; title: string; body: string }[] }).cheatSheets.push({ track, title, body: raw });
  }
  return result;
}
