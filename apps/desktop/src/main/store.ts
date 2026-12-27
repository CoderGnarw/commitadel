// SPDX-License-Identifier: MIT
// progress-store: the ONLY module that writes user data (§4.3, §12.2).
// SQLite via better-sqlite3 with a JSON fallback (DECISIONS.md).
import { app } from "electron";
import { join } from "node:path";
import { mkdirSync, existsSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";

// The Electron bundle is ESM; better-sqlite3 is an external CommonJS module.
const require = createRequire(import.meta.url);

export interface ProfileRow { id: string; name: string; avatar_seed: string; created_at: string; language: string; settings_json: string; }
export interface ProgressRow { profile_id: string; lesson_id: string; status: string; score: number; completed_at: string | null; }
export interface XpRow { profile_id: string; delta: number; reason: string; ref_id: string; created_at: string; }
export interface StreakRow { profile_id: string; current: number; longest: number; last_active_date: string | null; freeze_used: number; }
export interface ReviewRow { profile_id: string; concept_tag: string; due_at: string; box: number; }
export interface FlashcardRow { profile_id: string; card_id: string; box: number; due_at: string; }

const DB_NAME = "commitadel.sqlite";

const PROGRESS_TABLES = [
  "profiles", "lesson_progress", "step_progress", "quiz_results", "roadmap",
  "xp_ledger", "achievements", "streaks", "review_schedule", "flashcards",
] as const;

const TABLE_COLUMNS: Record<string, string[]> = {
  profiles: ["id", "name", "avatar_seed", "created_at", "language", "settings_json"],
  lesson_progress: ["profile_id", "lesson_id", "status", "score", "completed_at"],
  step_progress: ["profile_id", "lesson_id", "step_id", "done"],
  quiz_results: ["profile_id", "quiz_id", "stage", "items_json", "score", "taken_at"],
  roadmap: ["profile_id", "generated_at", "entries_json"],
  xp_ledger: ["profile_id", "delta", "reason", "ref_id", "created_at"],
  achievements: ["profile_id", "achievement_id", "unlocked_at", "seen"],
  streaks: ["profile_id", "current", "longest", "last_active_date", "freeze_used"],
  review_schedule: ["profile_id", "concept_tag", "due_at", "box"],
  flashcards: ["profile_id", "card_id", "box", "due_at"],
};

type Db = {
  prepare: (sql: string) => { run: (...a: unknown[]) => unknown; get: (...a: unknown[]) => unknown; all: (...a: unknown[]) => unknown[] };
  exec: (sql: string) => void;
};

function dbPath(): string {
  const dir = app.getPath("userData");
  mkdirSync(dir, { recursive: true });
  return join(dir, DB_NAME);
}

export function createProgressStore() {
  let db: Db | null = null;
  let jsonPath = "";
  const jsonFallback = new Map<string, unknown>();

  function initSqlite(): boolean {
    try {
      // Lazy require to keep JSON fallback available if native build fails.
      const Database = require("better-sqlite3") as typeof import("better-sqlite3");
      db = new Database(dbPath()) as Db;
      db.exec(`PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, name TEXT, avatar_seed TEXT, created_at TEXT, language TEXT, settings_json TEXT);
        CREATE TABLE IF NOT EXISTS lesson_progress (profile_id TEXT, lesson_id TEXT, status TEXT, score INTEGER, completed_at TEXT, PRIMARY KEY(profile_id, lesson_id));
        CREATE TABLE IF NOT EXISTS step_progress (profile_id TEXT, lesson_id TEXT, step_id TEXT, done INTEGER, PRIMARY KEY(profile_id, lesson_id, step_id));
        CREATE TABLE IF NOT EXISTS quiz_results (profile_id TEXT, quiz_id TEXT, stage INTEGER, items_json TEXT, score INTEGER, taken_at TEXT);
        CREATE TABLE IF NOT EXISTS roadmap (profile_id TEXT PRIMARY KEY, generated_at TEXT, entries_json TEXT);
        CREATE TABLE IF NOT EXISTS xp_ledger (profile_id TEXT, delta INTEGER, reason TEXT, ref_id TEXT, created_at TEXT);
        CREATE TABLE IF NOT EXISTS achievements (profile_id TEXT, achievement_id TEXT, unlocked_at TEXT, seen INTEGER, PRIMARY KEY(profile_id, achievement_id));
        CREATE TABLE IF NOT EXISTS streaks (profile_id TEXT PRIMARY KEY, current INTEGER, longest INTEGER, last_active_date TEXT, freeze_used INTEGER);
        CREATE TABLE IF NOT EXISTS review_schedule (profile_id TEXT, concept_tag TEXT, due_at TEXT, box INTEGER, PRIMARY KEY(profile_id, concept_tag));
        CREATE TABLE IF NOT EXISTS flashcards (profile_id TEXT, card_id TEXT, box INTEGER, due_at TEXT, PRIMARY KEY(profile_id, card_id));
        CREATE TABLE IF NOT EXISTS media_cache (key TEXT PRIMARY KEY, path TEXT, bytes INTEGER, fetched_at TEXT);
        CREATE TABLE IF NOT EXISTS backups_meta (id TEXT PRIMARY KEY, path TEXT, created_at TEXT);`);
      return true;
    } catch (e) {
      db = null;
      console.warn("[commitadel] better-sqlite3 unavailable, using JSON fallback:", (e as Error).message);
      return false;
    }
  }

  function init() {
    if (!initSqlite()) {
      db = null;
      jsonPath = join(app.getPath("userData"), "commitadel-fallback.json");
      try { if (existsSync(jsonPath)) Object.assign(jsonFallback, JSON.parse(readFileSync(jsonPath, "utf8"))); } catch {}
    }
  }

  const persistJson = () => { if (!db && jsonPath) writeFileSync(jsonPath, JSON.stringify(Object.fromEntries(jsonFallback), null, 2)); };

  function rows<T>(table: string): T[] {
    if (db) return (db.prepare(`SELECT * FROM ${table}`).all() as T[]);
    return (jsonFallback.get(table) as T[] | undefined) ?? [];
  }
  function saveRows<T>(table: string, data: T[]) { if (!db) { jsonFallback.set(table, data); persistJson(); } }

  /** Replace a table during a validated cdx1 import, in both storage modes. */
  function replaceRows(table: string, data: Record<string, unknown>[]) {
    if (!db) { saveRows(table, data); return; }
    const columns = TABLE_COLUMNS[table];
    if (!columns) return;
    db.prepare(`DELETE FROM ${table}`).run();
    const sql = `INSERT INTO ${table} (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})`;
    for (const row of data) {
      db.prepare(sql).run(...columns.map((column) => row[column] ?? null));
    }
  }

  init();

  function exportRows(profileId?: string): Record<string, unknown> {
    const result: Record<string, unknown> = {
      format: "cdx1",
      version: 1,
      exportedAt: new Date().toISOString(),
    };
    if (profileId) result.profileId = profileId;
    for (const table of PROGRESS_TABLES) {
      result[table] = rows<Record<string, unknown>>(table).filter((row) => {
        if (!profileId) return true;
        return table === "profiles" ? row.id === profileId : row.profile_id === profileId;
      });
    }
    return result;
  }

  return {
    listProfiles(): ProfileRow[] { return rows<ProfileRow>("profiles"); },
    createProfile(name: string): ProfileRow {
      const p: ProfileRow = { id: randomUUID(), name, avatar_seed: Math.random().toString(36).slice(2, 10), created_at: new Date().toISOString(), language: "en", settings_json: "{}" };
      if (db) db.prepare("INSERT INTO profiles VALUES (?,?,?,?,?,?)").run(p.id, p.name, p.avatar_seed, p.created_at, p.language, p.settings_json);
      else { const arr = rows<ProfileRow>("profiles"); arr.push(p); saveRows("profiles", arr); }
      return p;
    },
    deleteProfile(id: string) {
      for (const table of PROGRESS_TABLES) {
        if (db) {
          const key = table === "profiles" ? "id" : "profile_id";
          db.prepare(`DELETE FROM ${table} WHERE ${key} = ?`).run(id);
        } else {
          const key = table === "profiles" ? "id" : "profile_id";
          saveRows(table, rows<Record<string, unknown>>(table).filter((row) => row[key] !== id));
        }
      }
    },
    getProgress(profileId: string) {
      return { lessons: rows<ProgressRow>("lesson_progress").filter((r) => r.profile_id === profileId), steps: rows<ProgressRow & { step_id: string }>("step_progress").filter((r) => r.profile_id === profileId) };
    },
    getRoadmap(profileId: string): unknown[] {
      const row = rows<Record<string, unknown>>("roadmap").find((r) => r.profile_id === profileId);
      if (!row) return [];
      try {
        const parsed = JSON.parse(String(row.entries_json ?? "[]"));
        return Array.isArray(parsed) ? parsed : [];
      } catch { return []; }
    },
    getXpTotal(profileId: string): number {
      return rows<Record<string, unknown>>("xp_ledger")
        .filter((r) => r.profile_id === profileId)
        .reduce((total, row) => total + Number(row.delta ?? 0), 0);
    },
    completeStep(profileId: string, lessonId: string, stepId: string) {
      if (db) db.prepare("INSERT OR REPLACE INTO step_progress VALUES (?,?,?,1)").run(profileId, lessonId, stepId);
      else { const arr = rows<Record<string, unknown>>("step_progress").filter((r) => !(r.profile_id === profileId && r.lesson_id === lessonId && r.step_id === stepId)); arr.push({ profile_id: profileId, lesson_id: lessonId, step_id: stepId, done: 1 }); saveRows("step_progress", arr); }
    },
    completeLesson(profileId: string, lessonId: string, xp: number) {
      const existing = rows<ProgressRow>("lesson_progress").find((r) => r.profile_id === profileId && r.lesson_id === lessonId);
      if (!existing) {
        if (db) db.prepare("INSERT INTO lesson_progress VALUES (?,?,?,?,?)").run(profileId, lessonId, "completed", 0, new Date().toISOString());
        else {
          const arr = rows<Record<string, unknown>>("lesson_progress");
          arr.push({ profile_id: profileId, lesson_id: lessonId, status: "completed", score: 0, completed_at: new Date().toISOString() });
          saveRows("lesson_progress", arr);
        }
        // Replaying a lesson must not farm the same completion XP.
        this.addXp(profileId, xp, "lessonComplete", lessonId);
      }
      this.touchStreak(profileId);
    },
    saveQuiz(profileId: string, quizId: string, stage: number, items: unknown, score: number) {
      if (db) db.prepare("INSERT INTO quiz_results VALUES (?,?,?,?,?,?)").run(profileId, quizId, stage, JSON.stringify(items), score, new Date().toISOString());
      else { const arr = rows<Record<string, unknown>>("quiz_results"); arr.push({ profile_id: profileId, quiz_id: quizId, stage, items_json: JSON.stringify(items), score, taken_at: new Date().toISOString() }); saveRows("quiz_results", arr); }
    },
    saveRoadmap(profileId: string, entries: unknown) {
      if (db) db.prepare("INSERT OR REPLACE INTO roadmap VALUES (?,?,?)").run(profileId, new Date().toISOString(), JSON.stringify(entries));
      else { const arr = rows<Record<string, unknown>>("roadmap").filter((r) => r.profile_id !== profileId); arr.push({ profile_id: profileId, generated_at: new Date().toISOString(), entries_json: JSON.stringify(entries) }); saveRows("roadmap", arr); }
    },
    addXp(profileId: string, delta: number, reason: string, refId: string) {
      if (db) db.prepare("INSERT INTO xp_ledger VALUES (?,?,?,?,?)").run(profileId, delta, reason, refId, new Date().toISOString());
      else { const arr = rows<Record<string, unknown>>("xp_ledger"); arr.push({ profile_id: profileId, delta, reason, ref_id: refId, created_at: new Date().toISOString() }); saveRows("xp_ledger", arr); }
    },
    unlock(profileId: string, achievementId: string) {
      if (db) db.prepare("INSERT OR IGNORE INTO achievements VALUES (?,?,?,0)").run(profileId, achievementId, new Date().toISOString());
      else { const arr = rows<Record<string, unknown>>("achievements"); if (!arr.some((r) => r.profile_id === profileId && r.achievement_id === achievementId)) { arr.push({ profile_id: profileId, achievement_id: achievementId, unlocked_at: new Date().toISOString(), seen: 0 }); saveRows("achievements", arr); } }
    },
    markSeen(profileId: string, achievementId: string) {
      if (db) db.prepare("UPDATE achievements SET seen = 1 WHERE profile_id = ? AND achievement_id = ?").run(profileId, achievementId);
      else { for (const r of rows<Record<string, unknown>>("achievements")) if (r.profile_id === profileId && r.achievement_id === achievementId) r.seen = 1; saveRows("achievements", rows<Record<string, unknown>>("achievements")); }
    },
    getStreak(profileId: string): StreakRow | null { return rows<StreakRow>("streaks").find((r) => r.profile_id === profileId) ?? null; },
    touchStreak(profileId: string) {
      const cur = this.getStreak(profileId);
      if (!cur) { if (db) db.prepare("INSERT INTO streaks VALUES (?,?,?,?,?)").run(profileId, 1, 1, new Date().toISOString().slice(0, 10), 0); else { const arr = rows<Record<string, unknown>>("streaks"); arr.push({ profile_id: profileId, current: 1, longest: 1, last_active_date: new Date().toISOString().slice(0, 10), freeze_used: 0 }); saveRows("streaks", arr); } return; }
      const today = new Date().toISOString().slice(0, 10);
      if (cur.last_active_date === today) return;
      const gap = Math.round((Date.parse(today) - Date.parse(cur.last_active_date ?? today)) / 86400000);
      let next = { current: cur.current + 1, longest: Math.max(cur.longest, cur.current + 1), freeze: cur.freeze_used };
      if (gap > 2 || (gap === 2 && cur.freeze_used)) next = { current: 1, longest: cur.longest, freeze: 0 };
      else if (gap === 2 && !cur.freeze_used) next.freeze = 1;
      if (db) db.prepare("UPDATE streaks SET current=?, longest=?, last_active_date=?, freeze_used=? WHERE profile_id=?").run(next.current, next.longest, today, next.freeze, profileId);
      else { for (const r of rows<Record<string, unknown>>("streaks")) if (r.profile_id === profileId) { r.current = next.current; r.longest = next.longest; r.last_active_date = today; r.freeze_used = next.freeze; } saveRows("streaks", rows<Record<string, unknown>>("streaks")); }
    },
    getReviews(profileId: string): ReviewRow[] { return rows<ReviewRow>("review_schedule").filter((r) => r.profile_id === profileId); },
    scheduleReviews(profileId: string, tags: string[]) {
      for (const tag of tags) {
        const existing = this.getReviews(profileId).find((r) => r.concept_tag === tag);
        if (!existing) {
          if (db) db.prepare("INSERT OR IGNORE INTO review_schedule VALUES (?,?,?,?)").run(profileId, tag, new Date(Date.now() + 86400000).toISOString(), 0);
          else { const arr = rows<Record<string, unknown>>("review_schedule"); if (!arr.some((r) => r.profile_id === profileId && r.concept_tag === tag)) { arr.push({ profile_id: profileId, concept_tag: tag, due_at: new Date(Date.now() + 86400000).toISOString(), box: 0 }); saveRows("review_schedule", arr); } }
        }
      }
    },
    reviewDone(profileId: string, tag: string, correct: boolean) {
      const cur = this.getReviews(profileId).find((r) => r.concept_tag === tag);
      if (!cur) return;
      const box = correct ? Math.min(cur.box + 1, 4) : Math.max(cur.box - 1, 0);
      const due = new Date(Date.now() + [1, 3, 7, 16, 35][box] * 86400000).toISOString();
      if (db) db.prepare("UPDATE review_schedule SET box=?, due_at=? WHERE profile_id=? AND concept_tag=?").run(box, due, profileId, tag);
      else { for (const r of rows<Record<string, unknown>>("review_schedule")) if (r.profile_id === profileId && r.concept_tag === tag) { r.box = box; r.due_at = due; } saveRows("review_schedule", rows<Record<string, unknown>>("review_schedule")); }
    },
    getFlashcards(profileId: string): FlashcardRow[] { return rows<FlashcardRow>("flashcards").filter((r) => r.profile_id === profileId); },
    starFlashcard(profileId: string, cardId: string) {
      if (db) db.prepare("INSERT OR IGNORE INTO flashcards VALUES (?,?,?,?)").run(profileId, cardId, 0, new Date().toISOString());
      else { const arr = rows<Record<string, unknown>>("flashcards"); if (!arr.some((r) => r.profile_id === profileId && r.card_id === cardId)) { arr.push({ profile_id: profileId, card_id: cardId, box: 0, due_at: new Date().toISOString() }); saveRows("flashcards", arr); } }
    },
    getSettings(profileId: string): Record<string, unknown> {
      const p = this.listProfiles().find((x) => x.id === profileId);
      if (!p) return {};
      try { return JSON.parse(p.settings_json || "{}") as Record<string, unknown>; }
      catch { return {}; }
    },
    saveSettings(profileId: string, settings: Record<string, unknown>) {
      if (db) db.prepare("UPDATE profiles SET settings_json=? WHERE id=?").run(JSON.stringify(settings), profileId);
      else { for (const p of rows<Record<string, unknown>>("profiles")) if (p.id === profileId) p.settings_json = JSON.stringify(settings); saveRows("profiles", rows<Record<string, unknown>>("profiles")); }
    },
    listAchievements(): string[] { return []; },
    exportData(profileId: string) {
      return exportRows(profileId);
    },
    importData(data: unknown): boolean {
      if (!data || typeof data !== "object" || Array.isArray(data)) return false;
      const d = data as Record<string, unknown>;
      if (d.format !== "cdx1") return false;
      // Validate the complete payload before changing any table.
      for (const table of PROGRESS_TABLES) {
        const value = d[table];
        if (value === undefined) continue;
        if (!Array.isArray(value) || value.some((row) => !row || typeof row !== "object" || Array.isArray(row))) return false;
      }
      for (const table of PROGRESS_TABLES) {
        const value = d[table];
        if (Array.isArray(value)) replaceRows(table, value as Record<string, unknown>[]);
      }
      return true;
    },
    backup() {
      const dir = join(app.getPath("userData"), "backups");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, `commitadel-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.cdx1.json`);
      // A backup is a full vault snapshot, including every profile.
      writeFileSync(file, JSON.stringify(exportRows(), null, 2));
      // Keep last 5.
      const files = readdirSync(dir).filter((f) => f.endsWith(".cdx1.json")).sort();
      while (files.length > 5) { unlinkSync(join(dir, files.shift()!)); }
      return file;
    },
  };
}
