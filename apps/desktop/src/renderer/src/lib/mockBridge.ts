// SPDX-License-Identifier: MIT
// Browser mock bridge: lets the full UI run without Electron (dev/preview).
// Uses the SAME pure content-loader + schema validation as the main process,
// so the browser demo exercises real parsing and validation. All persistence
// is localStorage. No network calls beyond the allowlist (§12.1).
/// <reference types="vite/client" />
import type { Course, Lesson } from "shared/types.js";
import { buildLesson, buildCourse, parseLessonFile, isSimpleVariant } from "../../../shared/content-loader.js";
import { DEFAULT_SETTINGS, type Settings } from "shared/types.js";

// Vite raw imports: every content file, bundled locally.
const lessonFiles = import.meta.glob("../../../../../../content/tracks/*/lessons/*.md", { query: "?raw", import: "default", eager: true });
const courseFiles = import.meta.glob("../../../../../../content/tracks/*/course.json", { query: "?raw", import: "default", eager: true });
const checkpointFiles = import.meta.glob("../../../../../../content/tracks/*/checkpoints/*.json", { query: "?raw", import: "default", eager: true });
const cheatSheetFiles = import.meta.glob("../../../../../../content/tracks/*/cheat-sheet.md", { query: "?raw", import: "default", eager: true });

function loadContent(): { lessons: Lesson[]; courses: Course[]; errors: string[]; checkpoints: unknown[]; cheatSheets: { track: string; title: string; body: string }[] } {
  const errors: string[] = [];
  const lessons: Lesson[] = [];
  const courses: Course[] = [];
  const entries = Object.entries(lessonFiles);
  for (const [path, raw] of entries) {
    if (isSimpleVariant(path)) continue;
    try {
      const rel = path.replace(/^.*content\//, "content/");
      lessons.push(buildLesson(parseLessonFile(rel, String(raw))));
    } catch (e) { errors.push(`${path}: ${(e as Error).message}`); }
  }
  for (const [path, raw] of entries) {
    if (!isSimpleVariant(path)) continue;
    try {
      const parsed = parseLessonFile(path, String(raw));
      const meta = parsed.frontmatter as { id?: string; lang?: string; title?: string };
      const base = lessons.find((l) => l.meta.id === meta.id);
      if (base) base.simple = { lang: meta.lang ?? "de", title: meta.title ?? base.meta.title, body: parsed.body };
      else errors.push(`${path}: no base lesson for simple variant`);
    } catch (e) { errors.push(`${path}: ${(e as Error).message}`); }
  }
  for (const raw of Object.values(courseFiles)) {
    try { courses.push(buildCourse(JSON.parse(String(raw)))); } catch (e) { errors.push(`course: ${(e as Error).message}`); }
  }
  const checkpoints: unknown[] = [];
  for (const raw of Object.values(checkpointFiles)) {
    try { checkpoints.push(JSON.parse(String(raw))); } catch (e) { errors.push(`checkpoint: ${(e as Error).message}`); }
  }
  const cheatSheets: { track: string; title: string; body: string }[] = [];
  for (const [path, raw] of Object.entries(cheatSheetFiles)) {
    const track = /tracks\/([^/]+)\/cheat-sheet/.exec(path)?.[1] ?? "unknown";
    const text = String(raw);
    const title = /title:\s*"?([^"\n]+)"?/.exec(text)?.[1] ?? track;
    cheatSheets.push({ track, title, body: text });
  }
  return { lessons, courses, errors, checkpoints, cheatSheets };
}

const LS = {
  get<T>(key: string, fallback: T): T {
    try {
      const v = localStorage.getItem(`commitadel:${key}`);
      if (v === null) return fallback;
      try { return JSON.parse(v) as T; } catch { return v as T; }
    } catch { return fallback; }
  },
  set(key: string, value: unknown) { localStorage.setItem(`commitadel:${key}`, JSON.stringify(value)); },
};

export function createMockBridge() {
  const content = loadContent();
  return {
    content: { load: async () => content },
    store: {
      profiles: async () => LS.get<{ id: string; name: string }[]>("profiles", []),
      createProfile: async (name: string) => {
        const p = { id: crypto.randomUUID(), name };
        LS.set("profiles", [...LS.get<{ id: string; name: string }[]>("profiles", []), p]);
        return p;
      },
      deleteProfile: async (id: string) => LS.set("profiles", LS.get<{ id: string; name: string }[]>("profiles", []).filter((p) => p.id !== id)),
      progress: async () => ({ lessons: LS.get<unknown[]>("done", []).map((id) => ({ lesson_id: id, status: "completed" })), steps: [] }),
      roadmap: async () => LS.get<unknown[]>("roadmap", []),
      xpTotal: async () => LS.get<number>("xp", 0),
      completeStep: async () => undefined,
      completeLesson: async (_p: string, lessonId: string, xp: number) => {
        const done = new Set(LS.get<string[]>("done", [])); done.add(lessonId); LS.set("done", [...done]);
        LS.set("xp", LS.get<number>("xp", 0) + xp);
      },
      saveQuiz: async () => undefined,
      saveRoadmap: async (_p: string, entries: unknown) => LS.set("roadmap", entries),
      xp: async (_p: string, delta: number) => LS.set("xp", LS.get<number>("xp", 0) + delta),
      unlock: async () => undefined,
      markSeen: async () => undefined,
      streak: async () => null,
      touchStreak: async () => undefined,
      reviews: async () => [],
      scheduleReviews: async () => undefined,
      reviewDone: async () => undefined,
      flashcards: async () => [],
      starFlashcard: async () => undefined,
      exportData: async () => ({ format: "cdx1", mock: true }),
      importData: async () => true,
      backup: async () => null,
      settings: async () => LS.get<Partial<Settings>>("settings", {}),
      saveSettings: async (_p: string, s: Settings) => LS.set("settings", s),
    },
    fs: {
      saveExport: async (json: string) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        a.download = "commitadel-export.cdx1.json"; a.click();
        return "download";
      },
      readImport: async () => null,
      pickBackupFolder: async () => null,
    },
    updater: { checkNow: async () => null },
    packs: { download: async () => ({ ok: false, error: "downloads need the desktop app" }) },
    ai: { ask: async () => ({ ok: false, error: "AI is configured in the desktop app" }), review: async () => ({ ok: false, error: "" }) },
    shell: { openExternal: async (url: string) => { window.open(url, "_blank", "noopener"); return true; } },
    onUpdateAvailable: () => ({ remove: () => undefined }),
  };
}

export const mockContent = loadContent();
export { DEFAULT_SETTINGS };
