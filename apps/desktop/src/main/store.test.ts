// SPDX-License-Identifier: MIT
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let userDataDir = "";
vi.mock("electron", () => ({
  app: { getPath: () => userDataDir },
}));

import { createProgressStore } from "./store.js";

describe("progress store persistence", () => {
  beforeEach(() => {
    userDataDir = mkdtempSync(join(tmpdir(), "commitadel-store-"));
  });

  afterEach(() => {
    rmSync(userDataDir, { recursive: true, force: true });
  });

  it("round-trips a profile through cdx1 export/import and writes a full backup", () => {
    const store = createProgressStore();
    const profile = store.createProfile("Ada");
    store.completeLesson(profile.id, "python-1-1", 10);
    store.completeLesson(profile.id, "python-1-1", 10); // replay: no duplicate XP
    store.unlock(profile.id, "first-stone");

    const exported = store.exportData(profile.id) as Record<string, unknown>;
    expect(exported.format).toBe("cdx1");
    expect(exported.profiles).toHaveLength(1);
    expect(exported.lesson_progress).toHaveLength(1);
    expect(exported.xp_ledger).toHaveLength(1);

    const backupFile = store.backup();
    const backup = JSON.parse(readFileSync(backupFile, "utf8")) as Record<string, unknown>;
    expect(backup.profiles).toHaveLength(1);
    expect(backup.lesson_progress).toHaveLength(1);

    // Import into a fresh vault, not merely back into the same connection.
    userDataDir = mkdtempSync(join(tmpdir(), "commitadel-store-import-"));
    const restored = createProgressStore();
    expect(restored.importData(exported)).toBe(true);
    expect(restored.listProfiles().map((p) => p.name)).toEqual(["Ada"]);
    expect(restored.getProgress(profile.id).lessons).toHaveLength(1);
    expect(restored.getStreak(profile.id)?.current).toBe(1);

    restored.deleteProfile(profile.id);
    expect(restored.listProfiles()).toHaveLength(0);
    expect(restored.getProgress(profile.id).lessons).toHaveLength(0);
  });

  it("rejects malformed imports without changing the vault", () => {
    const store = createProgressStore();
    const profile = store.createProfile("Ada");
    expect(store.importData({ format: "cdx1", profiles: "not-an-array" })).toBe(false);
    expect(store.importData(null)).toBe(false);
    expect(store.listProfiles().map((p) => p.id)).toEqual([profile.id]);
  });
});
