// SPDX-License-Identifier: MIT
// Commitadel main process: window, content loading, progress store (SQLite),
// updater, media/pack downloads, AI bridge. Zero telemetry (§12.1).
import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import { join } from "node:path";
import { existsSync, readFileSync, readdirSync, mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { createProgressStore } from "./store.js";
import { loadContent } from "./content.js";
import { checkForUpdate } from "./updater.js";
import { downloadCoursePack } from "./downloads.js";
import { aiAsk, aiReview } from "./ai.js";

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;
let win: BrowserWindow | null = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 640,
    title: "Commitadel",
    backgroundColor: "#0b0e14",
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(join(__dirname, "../../dist/renderer/index.html"));
  }
  win.on("closed", () => { win = null; });
}

app.whenReady().then(() => {
  createWindow();
  // Updater: at most once per 24 h (H4) — never auto-installs.
  if (app.isPackaged) {
    const g = globalThis as unknown as Record<string, number>;
    const last = g.__commitadelLastUpdateCheck ?? 0;
    if (Date.now() - last > 24 * 3600 * 1000) {
      g.__commitadelLastUpdateCheck = Date.now();
      checkForUpdate().then((info) => { if (info && win) win.webContents.send("update-available", info); }).catch(() => {});
    }
  }
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

// ---------- IPC ----------
const store = createProgressStore();

ipcMain.handle("content:load", () => loadContent());
ipcMain.handle("store:profiles", () => store.listProfiles());
ipcMain.handle("store:createProfile", (_e, name: string) => store.createProfile(name));
ipcMain.handle("store:deleteProfile", (_e, id: string) => store.deleteProfile(id));
ipcMain.handle("store:progress", (_e, profileId: string) => store.getProgress(profileId));
ipcMain.handle("store:roadmap", (_e, profileId: string) => store.getRoadmap(profileId));
ipcMain.handle("store:xpTotal", (_e, profileId: string) => store.getXpTotal(profileId));
ipcMain.handle("store:completeStep", (_e, profileId: string, lessonId: string, stepId: string) => store.completeStep(profileId, lessonId, stepId));
ipcMain.handle("store:completeLesson", (_e, profileId: string, lessonId: string, xp: number) => store.completeLesson(profileId, lessonId, xp));
ipcMain.handle("store:saveQuiz", (_e, profileId: string, quizId: string, stage: number, items: unknown, score: number) => store.saveQuiz(profileId, quizId, stage, items, score));
ipcMain.handle("store:saveRoadmap", (_e, profileId: string, entries: unknown) => store.saveRoadmap(profileId, entries));
ipcMain.handle("store:xp", (_e, profileId: string, delta: number, reason: string, refId: string) => store.addXp(profileId, delta, reason, refId));
ipcMain.handle("store:unlock", (_e, profileId: string, achievementId: string) => store.unlock(profileId, achievementId));
ipcMain.handle("store:markSeen", (_e, profileId: string, achievementId: string) => store.markSeen(profileId, achievementId));
ipcMain.handle("store:streak", (_e, profileId: string) => store.getStreak(profileId));
ipcMain.handle("store:touchStreak", (_e, profileId: string) => store.touchStreak(profileId));
ipcMain.handle("store:reviews", (_e, profileId: string) => store.getReviews(profileId));
ipcMain.handle("store:scheduleReviews", (_e, profileId: string, tags: string[]) => store.scheduleReviews(profileId, tags));
ipcMain.handle("store:reviewDone", (_e, profileId: string, tag: string, correct: boolean) => store.reviewDone(profileId, tag, correct));
ipcMain.handle("store:flashcards", (_e, profileId: string) => store.getFlashcards(profileId));
ipcMain.handle("store:starFlashcard", (_e, profileId: string, cardId: string) => store.starFlashcard(profileId, cardId));
ipcMain.handle("store:exportData", (_e, profileId: string) => store.exportData(profileId));
ipcMain.handle("store:importData", (_e, data: unknown) => store.importData(data));
ipcMain.handle("store:backup", () => store.backup());
ipcMain.handle("store:settings", (_e, profileId: string) => store.getSettings(profileId));
ipcMain.handle("store:saveSettings", (_e, profileId: string, settings: unknown) => store.saveSettings(profileId, settings as Record<string, unknown>));
ipcMain.handle("store:achievements", () => store.listAchievements());

ipcMain.handle("fs:saveExport", async (_e, json: string) => {
  const r = await dialog.showSaveDialog(win!, { defaultPath: "commitadel-export.cdx1.json", filters: [{ name: "Commitadel export", extensions: ["json"] }] });
  if (r.canceled || !r.filePath) return null;
  writeFileSync(r.filePath, json);
  return r.filePath;
});
ipcMain.handle("fs:readImport", async () => {
  const r = await dialog.showOpenDialog(win!, { properties: ["openFile"], filters: [{ name: "Commitadel export", extensions: ["json"] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  return readFileSync(r.filePaths[0], "utf8");
});
ipcMain.handle("fs:pickBackupFolder", async () => {
  const r = await dialog.showOpenDialog(win!, { properties: ["openDirectory"] });
  return r.canceled ? null : r.filePaths[0];
});

ipcMain.handle("updater:checkNow", async () => checkForUpdate());
ipcMain.handle("packs:download", (_e, packId: string, url: string, sha256: string) => downloadCoursePack(packId, url, sha256));
ipcMain.handle("ai:ask", (_e, payload: unknown) => aiAsk(payload as import("./ai.js").AiAskPayload));
ipcMain.handle("ai:review", (_e, payload: unknown) => aiReview(payload as import("./ai.js").AiAskPayload & { code: string; failingTests: string }));

ipcMain.handle("shell:openExternal", (_e, url: string) => {
  // Only the allowlisted hosts (§12.1) may be opened; enforced in preload+here.
  if (!isAllowedExternal(url)) return false;
  shell.openExternal(url);
  return true;
});

export function isAllowedExternal(url: string): boolean {
  try {
    const u = new URL(url);
    const host = u.hostname;
    return (
      host === "github.com" || host === "api.github.com" || host === "objects.githubusercontent.com" ||
      host === "github-releases.githubusercontent.com" || host.endsWith(".githubusercontent.com") ||
      host === "www.youtube-nocookie.com" || host === "youtube-nocookie.com" ||
      host === "www.youtube.com" || host === "youtu.be"
    );
  } catch { return false; }
}
