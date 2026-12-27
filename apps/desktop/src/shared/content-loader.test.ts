// SPDX-License-Identifier: MIT
// Validates every shipped lesson against the schema + lint rules (§4.5, §5.4),
// and exercises the markdown/box/step parser. Runs in vitest (Node).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildLesson, buildCourse, parseLessonFile } from "./content-loader.js";

const contentDir = join(__dirname, "../../../../content");
const TRACKS = ["python", "javascript-node", "java", "csharp", "web-literacy", "toolbox", "godot", "unity", "unreal"];

function lessonFiles(): string[] {
  const out: string[] = [];
  for (const t of TRACKS) {
    const dir = join(contentDir, "tracks", t, "lessons");
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) out.push(join(dir, f));
  }
  return out;
}

describe("content-loader", () => {
  it("parses the Section 17 sample lesson (python-2-1) with steps, boxes, micro-check", () => {
    const raw = parseLessonFile("python-2-1.md", readFileSync(join(contentDir, "tracks/python/lessons/python-2-1.md"), "utf8"));
    const lesson = buildLesson(raw);
    expect(lesson.meta.id).toBe("python-2-1");
    expect(lesson.steps.length).toBeGreaterThanOrEqual(5);
    expect(lesson.boxes.some((b) => b.kind === "why")).toBe(true);
    expect(lesson.boxes.some((b) => b.kind === "common-mistake")).toBe(true);
    expect(lesson.microCheck.length).toBe(4);
    const ex = lesson.steps.map((st) => st.exercise).find(Boolean);
    expect(ex?.language).toBe("python");
    expect(ex?.tests.length).toBe(2);
    expect(ex?.hints.tier1.length).toBeGreaterThan(0);
  });

  it("parses the German simple-language variant without failing lint", () => {
    const raw = parseLessonFile("python-2-1.simple.md", readFileSync(join(contentDir, "tracks/python/lessons/python-2-1.simple.md"), "utf8"));
    const lesson = buildLesson(raw);
    expect(lesson.meta.lang).toBe("de");
    expect(lesson.boxes.length).toBeGreaterThan(0);
  });

  it("builds all nine course catalogs", () => {
    for (const t of TRACKS) {
      const c = buildCourse(JSON.parse(readFileSync(join(contentDir, "tracks", t, "course.json"), "utf8")));
      expect(c.id).toBe(t);
      expect(c.modules.length).toBeGreaterThan(0);
      expect(c.goalTags.length).toBeGreaterThan(0);
    }
  });

  it("every shipped lesson validates and lints clean (WHY + common-mistake boxes)", () => {
    const files = lessonFiles();
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const f of files) {
      const lesson = buildLesson(parseLessonFile(f, readFileSync(f, "utf8")));
      expect(lesson.meta.id, f).toBeTruthy();
      expect(lesson.steps.length, f).toBeGreaterThan(0);
    }
  });

  it("fails loudly on invalid content", () => {
    expect(() => buildLesson(parseLessonFile("bad.md", "---\nid: bad\ntrack: x\nmodule: y\n---\n\n# no boxes\n"))).toThrow();
  });
});
