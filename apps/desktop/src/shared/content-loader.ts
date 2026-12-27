// SPDX-License-Identifier: MIT
// content-loader: reads content/, validates against content-schema, returns typed
// Course/Lesson objects. Fails loudly on invalid content (§4.3). Pure — testable
// both in Node and renderer. Uses a markdown+frontmatter mini-parser so content
// stays human-authored (§4.5).

import { validate, schemas } from "@commitadel/content-schema";
import type { Box, Course, Exercise, HintLadder, Lesson, LessonStep, MicroCheckItem } from "./types.js";

export interface RawLesson { path: string; frontmatter: unknown; body: string; }

export interface LoadResult {
  lessons: Lesson[];
  courses: Course[];
  errors: string[];
  warnings: string[];
}

/** Parse YAML frontmatter + markdown body (simple, dependency-free). */
export function parseLessonFile(path: string, raw: string): RawLesson {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!m) throw new Error(`${path}: missing YAML frontmatter`);
  const frontmatter = parseSimpleYaml(m[1]);
  const body = raw.slice(m[0].length);
  return { path, frontmatter, body };
}

/** YAML subset parser: nested maps, sequences, strings, numbers, booleans. */
export function parseSimpleYaml(text: string): Record<string, unknown> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => ({ indent: l.length - l.trimStart().length, text: l.trim() }))
    .filter((l) => l.text && !l.text.startsWith("#"));

  let pos = 0;
  function parseBlock(indent: number): unknown {
    if (pos >= lines.length) return {};
    if (lines[pos].text.startsWith("- ")) return parseSeq(indent);
    return parseMap(indent);
  }
  function parseMap(indent: number): Record<string, unknown> {
    const obj: Record<string, unknown> = {};
    while (pos < lines.length) {
      const { indent: ind, text } = lines[pos];
      if (ind < indent) break;
      if (ind > indent) break;
      if (text.startsWith("- ")) break;
      const idx = text.indexOf(":");
      if (idx < 0) { pos++; continue; }
      const key = text.slice(0, idx).trim();
      const rest = text.slice(idx + 1).trim();
      pos++;
      if (rest === "") {
        // Value is a nested block (map or sequence) at deeper indent.
        if (pos < lines.length && lines[pos].indent > indent) {
          obj[key] = parseBlock(lines[pos].indent);
        } else {
          obj[key] = {};
        }
      } else if (rest === "[]") {
        obj[key] = [];
      } else if (rest.startsWith("[") && rest.endsWith("]")) {
        obj[key] = rest.slice(1, -1).split(",").map((s) => parseScalar(s.trim())).filter((s) => s !== "");
      } else if (rest === "|" || rest === ">") {
        // Block scalar: gather deeper-indented lines.
        const buf: string[] = [];
        while (pos < lines.length && lines[pos].indent > indent) { buf.push(lines[pos].text); pos++; }
        obj[key] = buf.join(rest === "|" ? "\n" : " ");
      } else {
        obj[key] = parseScalar(rest);
      }
    }
    return obj;
  }
  function parseSeq(indent: number): unknown[] {
    const arr: unknown[] = [];
    while (pos < lines.length) {
      const { indent: ind, text } = lines[pos];
      if (ind !== indent || !text.startsWith("- ")) break;
      const rest = text.slice(2).trim();
      if (rest.includes(":") && !rest.startsWith("[") && !rest.startsWith('"') && !rest.startsWith("'")) {
        // Inline map item: "- key: value" plus following deeper keys.
        const idx = rest.indexOf(":");
        const key = rest.slice(0, idx).trim();
        const val = rest.slice(idx + 1).trim();
        const obj: Record<string, unknown> = {};
        pos++;
        if (val === "") {
          obj[key] = pos < lines.length && lines[pos].indent > indent ? parseBlock(lines[pos].indent) : {};
        } else {
          obj[key] = parseScalar(val);
        }
        // Continuation keys of the same item (deeper indent, not a new "- " item).
        if (pos < lines.length && lines[pos].indent > indent && !lines[pos].text.startsWith("- ")) {
          Object.assign(obj, parseMap(lines[pos].indent) as Record<string, unknown>);
        }
        arr.push(obj);
      } else {
        pos++;
        arr.push(parseScalar(rest));
      }
    }
    return arr;
  }

  return parseBlock(lines[0]?.indent ?? 0) as Record<string, unknown>;
}

function parseScalar(s: string): unknown {
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null" || s === "~") return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
  return s;
}

/** Split markdown body into steps/boxes/code fences. */
export function parseLessonBody(body: string): { steps: LessonStep[]; boxes: Box[]; recap: string[]; microCheck: MicroCheckItem[] } {
  const steps: LessonStep[] = [];
  const boxes: Box[] = [];
  const recap: string[] = [];
  const microCheck: MicroCheckItem[] = [];
  const lines = body.split(/\r?\n/);
  let i = 0;
  let current: LessonStep | null = null;
  let buf: string[] = [];
  let inFence = false;
  let fenceLang = "";
  let fenceBuf: string[] = [];
  let inRecap = false;
  const flush = () => {
    if (current) {
      current.body = buf.join("\n").trim();
      steps.push(current);
    }
    current = null;
    buf = [];
  };
  while (i < lines.length) {
    const line = lines[i];
    const h = /^##\s+(?:Step\s+\d+\s*[—-]\s*)?(.+)$/.exec(line);
    const box = /^>\s*\*\*(?:⚠\s*)?(.+?)\*\*\s*$/.exec(line);
    if (/^##\s+Recap/i.test(line)) { flush(); inRecap = true; i++; continue; }
    if (/^##\s+Micro-check/i.test(line)) { flush(); inRecap = false; i++; continue; }
    if (line.startsWith("```")) {
      if (!inFence) { inFence = true; fenceLang = line.slice(3).trim(); fenceBuf = []; }
      else {
        inFence = false;
        if (current) current.code = { language: fenceLang || "text", source: fenceBuf.join("\n") };
        fenceBuf = [];
      }
      i++; continue;
    }
    if (inFence) { fenceBuf.push(line); i++; continue; }
    if (h && !line.startsWith("## Recap")) {
      flush();
      current = { kind: guessKind(h[1]), body: "" };
      inRecap = false;
      i++; continue;
    }
    if (box) {
      flush();
      boxes.push({ kind: guessBoxKind(box[1]), title: box[1].replace(/[⚠\s]+$/, "").trim(), body: "" });
      i++; continue;
    }
    if (inRecap && line.trim().startsWith("-")) {
      recap.push(line.trim().slice(1).trim());
      i++; continue;
    }
    if (/^##\s+Micro-check/i.test(line)) { inRecap = false; i++; continue; }
    if (current) buf.push(line);
    else if (boxes.length && boxes[boxes.length - 1].body === "") boxes[boxes.length - 1].body = line;
    i++;
  }
  flush();
  // Micro-check parsing: numbered items after the heading.
  const mcStart = body.indexOf("## Micro-check");
  if (mcStart >= 0) {
    const tail = body.slice(mcStart);
    const itemRe = /^\d+\.\s+\*\((MC|mc|predict|teach-back)\)\s*(.+)$/gm;
    let m: RegExpExecArray | null;
    while ((m = itemRe.exec(tail))) {
      const kind = m[1].toLowerCase() === "mc" ? "mc" : m[1].toLowerCase() === "predict" ? "predict" : "teachback";
      microCheck.push({ id: `mc-${microCheck.length + 1}`, kind, prompt: m[2].trim(), modelAnswer: kind === "teachback" ? "" : undefined });
    }
  }
  return { steps, boxes, recap, microCheck };
}

function guessKind(h: string): LessonStep["kind"] {
  const t = h.toLowerCase();
  if (t.includes("teach-back") || t.includes("teachback")) return "teachback";
  if (t.includes("debug")) return "debug";
  if (t.includes("exercise") || t.includes("your turn")) return "interactive";
  if (t.includes("experiment") || t.includes("what breaks")) return "experiment";
  if (t.includes("watch") || t.includes("concept") || t.includes("idea")) return "concept";
  if (t.includes("example") || t.includes("common mistakes")) return "example";
  if (t.includes("project")) return "project";
  return "concept";
}

function guessBoxKind(title: string): Box["kind"] {
  const t = title.toLowerCase();
  if (t.includes("common mistake") || t.includes("typische fehler") || t.includes("typische fehler")) return "common-mistake";
  if (t.includes("what breaks") || t.includes("what you just learned") || t.includes("was passiert") || t.includes("was du gelernt")) return "what-breaks-if";
  if (t.includes("deep dive") || t.includes("tiefergehend")) return "deep-dive";
  if (t.includes("try") || t.includes("probier")) return "try-it";
  if (t.includes("why") || t.includes("warum")) return "why";
  return "why";
}

/** Validate + build a Lesson from a raw file. Throws on schema failure (fail loudly). */
export function buildLesson(raw: RawLesson): Lesson {
  const v = validate(schemas.lessonFrontmatter, raw.frontmatter);
  if (!v.ok) throw new Error(`Invalid lesson ${raw.path}: ${v.errors.map((e) => `${e.instancePath} ${e.message}`).join("; ")}`);
  const meta = raw.frontmatter as Lesson["meta"];
  const { steps, boxes, recap, microCheck } = parseLessonBody(raw.body);
  // Attach exercise/hints from fenced yaml blocks.
  const exMatch = /```yaml\s*\n([\s\S]*?)```/.exec(raw.body);
  if (exMatch) {
    const cfg = parseSimpleYaml(exMatch[1]);
    const ex = cfg as Record<string, unknown>;
    const hints = (ex.hints ?? {}) as Record<string, string>;
    const last = steps[steps.length - 1];
    if (last && !last.exercise) {
      last.exercise = {
        id: (ex.id as string) ?? `${meta.id}-ex`,
        language: (ex.language as string) ?? "python",
        starter: (ex.starter as string) ?? "",
        solution: ex.solution as string | undefined,
        tests: (ex.tests as Exercise["tests"]) ?? [],
        hints: { tier1: hints.tier1 ?? "", tier2: hints.tier2 ?? "", tier3: hints.tier3 ?? "" },
      } as Exercise;
      last.hints = last.exercise.hints;
    }
  }
  // Lint-grade content rules (§5.4): every lesson needs ≥1 WHY + ≥1 common-mistake box.
  const hasWhy = boxes.some((b) => b.kind === "why");
  const hasCommon = boxes.some((b) => b.kind === "common-mistake");
  if (!hasWhy) throw new Error(`Content lint: ${meta.id} missing a WHY box (§5.4)`);
  if (!hasCommon) throw new Error(`Content lint: ${meta.id} missing a common-mistake box (§5.4)`);
  return { meta, steps, boxes, microCheck, recap };
}

/** Build the simple-language rendering of a lesson (§5.5), if authored. */
export function buildSimpleLesson(lesson: Lesson): Lesson | null {
  if (!lesson.simple) return null;
  const parsed = parseLessonBody(lesson.simple.body);
  const meta = { ...lesson.meta, title: lesson.simple.title, lang: lesson.simple.lang };
  return { ...lesson, meta, steps: parsed.steps, boxes: parsed.boxes, recap: parsed.recap, microCheck: parsed.microCheck };
}

/** True when a lesson file path is a simple-language variant. */
export function isSimpleVariant(path: string): boolean {
  return path.endsWith(".simple.md");
}

/** Parse a course.json file. */
export function buildCourse(data: unknown): Course {
  const v = validate(schemas.course, data);
  if (!v.ok) throw new Error(`Invalid course: ${v.errors.map((e) => `${e.instancePath} ${e.message}`).join("; ")}`);
  return data as Course;
}
