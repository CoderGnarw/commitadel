// SPDX-License-Identifier: MIT
// Preload: narrow, typed bridge. No Node APIs leak; contextIsolation stays on.
import { contextBridge, ipcRenderer } from "electron";

const api = {
  content: { load: () => ipcRenderer.invoke("content:load") },
  store: {
    profiles: () => ipcRenderer.invoke("store:profiles"),
    createProfile: (name: string) => ipcRenderer.invoke("store:createProfile", name),
    deleteProfile: (id: string) => ipcRenderer.invoke("store:deleteProfile", id),
    progress: (profileId: string) => ipcRenderer.invoke("store:progress", profileId),
    roadmap: (profileId: string) => ipcRenderer.invoke("store:roadmap", profileId),
    xpTotal: (profileId: string) => ipcRenderer.invoke("store:xpTotal", profileId),
    completeStep: (profileId: string, lessonId: string, stepId: string) => ipcRenderer.invoke("store:completeStep", profileId, lessonId, stepId),
    completeLesson: (profileId: string, lessonId: string, xp: number) => ipcRenderer.invoke("store:completeLesson", profileId, lessonId, xp),
    saveQuiz: (profileId: string, quizId: string, stage: number, items: unknown, score: number) => ipcRenderer.invoke("store:saveQuiz", profileId, quizId, stage, items, score),
    saveRoadmap: (profileId: string, entries: unknown) => ipcRenderer.invoke("store:saveRoadmap", profileId, entries),
    xp: (profileId: string, delta: number, reason: string, refId: string) => ipcRenderer.invoke("store:xp", profileId, delta, reason, refId),
    unlock: (profileId: string, achievementId: string) => ipcRenderer.invoke("store:unlock", profileId, achievementId),
    markSeen: (profileId: string, achievementId: string) => ipcRenderer.invoke("store:markSeen", profileId, achievementId),
    streak: (profileId: string) => ipcRenderer.invoke("store:streak", profileId),
    touchStreak: (profileId: string) => ipcRenderer.invoke("store:touchStreak", profileId),
    reviews: (profileId: string) => ipcRenderer.invoke("store:reviews", profileId),
    scheduleReviews: (profileId: string, tags: string[]) => ipcRenderer.invoke("store:scheduleReviews", profileId, tags),
    reviewDone: (profileId: string, tag: string, correct: boolean) => ipcRenderer.invoke("store:reviewDone", profileId, tag, correct),
    flashcards: (profileId: string) => ipcRenderer.invoke("store:flashcards", profileId),
    starFlashcard: (profileId: string, cardId: string) => ipcRenderer.invoke("store:starFlashcard", profileId, cardId),
    exportData: (profileId: string) => ipcRenderer.invoke("store:exportData", profileId),
    importData: (data: unknown) => ipcRenderer.invoke("store:importData", data),
    backup: () => ipcRenderer.invoke("store:backup"),
    settings: (profileId: string) => ipcRenderer.invoke("store:settings", profileId),
    saveSettings: (profileId: string, settings: unknown) => ipcRenderer.invoke("store:saveSettings", profileId, settings),
  },
  fs: {
    saveExport: (json: string) => ipcRenderer.invoke("fs:saveExport", json),
    readImport: () => ipcRenderer.invoke("fs:readImport"),
    pickBackupFolder: () => ipcRenderer.invoke("fs:pickBackupFolder"),
  },
  updater: { checkNow: () => ipcRenderer.invoke("updater:checkNow") },
  packs: { download: (packId: string, url: string, sha256: string) => ipcRenderer.invoke("packs:download", packId, url, sha256) },
  ai: { ask: (p: unknown) => ipcRenderer.invoke("ai:ask", p), review: (p: unknown) => ipcRenderer.invoke("ai:review", p) },
  shell: { openExternal: (url: string) => ipcRenderer.invoke("shell:openExternal", url) },
  onUpdateAvailable: (cb: (info: unknown) => void) => ipcRenderer.on("update-available", (_e, info) => cb(info)),
};

contextBridge.exposeInMainWorld("commitadel", api);
