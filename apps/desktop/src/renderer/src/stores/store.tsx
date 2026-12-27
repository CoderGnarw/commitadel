// SPDX-License-Identifier: MIT
// App store: profiles, settings, progress, XP, roadmap, and content. The main
// process is the only writer in Electron; localStorage is the browser-demo cache.
import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_SETTINGS, type Course, type Lesson, type Settings } from "shared/types.js";
import { createMockBridge } from "../lib/mockBridge.js";

export interface ProfileSummary { id: string; name: string; }
export interface RoadmapRow { trackId: string; moduleId: string; title: string; decision: string; reason: string; estMinutes: number; }

interface StoreState {
  ready: boolean;
  hasProfiles: boolean;
  profile: ProfileSummary | null;
  settings: Settings;
  courses: Course[];
  lessons: Lesson[];
  completedLessons: string[];
  checkpoints: unknown[];
  cheatSheets: { track: string; title: string; body: string }[];
  contentErrors: string[];
  totalXp: number;
  roadmap: RoadmapRow[];
  mascotMessage: string;
  hasOnboarded: () => boolean;
  setOnboarded: () => void;
  setActiveTrack: (id: string) => void;
  activeTrack: string;
  refresh: () => Promise<void>;
  saveSettings: (patch: Partial<Settings>) => Promise<void>;
  addXp: (delta: number, reason: string, refId: string) => Promise<void>;
  completeLesson: (lessonId: string, xp: number) => Promise<void>;
  completeStep: (lessonId: string, stepId: string) => Promise<void>;
  saveRoadmap: (entries: unknown[]) => Promise<void>;
  saveQuiz: (quizId: string, stage: number, items: unknown, score: number) => Promise<void>;
  touchStreak: () => Promise<void>;
  scheduleReviews: (tags: string[]) => Promise<void>;
  reviewDone: (tag: string, correct: boolean) => Promise<void>;
  starFlashcard: (cardId: string) => Promise<void>;
  unlock: (id: string) => Promise<void>;
  exportData: () => Promise<void>;
  importData: (data: unknown) => Promise<boolean>;
  backup: () => Promise<string | null>;
  createProfile: (name: string) => Promise<void>;
  checkNow: () => Promise<void>;
}

const Ctx = createContext<StoreState | null>(null);
type Bridge = Record<string, Record<string, (...a: unknown[]) => Promise<unknown>>>;
let cached: Bridge | null = null;
let mockMode = false;
const api = (): Bridge => {
  if (!cached) {
    const electronBridge = (window as unknown as { commitadel?: Bridge }).commitadel;
    if (electronBridge) cached = electronBridge;
    else {
      cached = createMockBridge() as unknown as Bridge;
      mockMode = true;
    }
  }
  return cached;
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`commitadel:${key}`);
    return raw === null ? fallback : JSON.parse(raw) as T;
  } catch { return fallback; }
}

interface ProgressPayload {
  lessons?: { lesson_id?: string; status?: string }[];
  steps?: unknown[];
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState | null>(null);

  async function refresh(): Promise<void> {
    const w = api();
    const profiles = ((await w.store.profiles()) as ProfileSummary[] | undefined) ?? [];
    const content = ((await w.content.load()) as { lessons: Lesson[]; courses: Course[]; errors: string[]; checkpoints?: unknown[]; cheatSheets?: { track: string; title: string; body: string }[] } | undefined) ?? { lessons: [], courses: [], errors: [] };
    const storedId = localStorage.getItem("commitadel:profile");
    const activeId = storedId && profiles.some((p) => p.id === storedId) ? storedId : profiles[0]?.id ?? "";
    if (activeId && activeId !== storedId) localStorage.setItem("commitadel:profile", activeId);

    const settingsRaw = activeId ? ((await w.store.settings(activeId)) as Partial<Settings> | undefined) ?? {} : {};
    const settings = { ...DEFAULT_SETTINGS, ...settingsRaw } as Settings;
    const progress = activeId ? ((await w.store.progress(activeId)) as ProgressPayload | undefined) ?? {} : {};
    const roadmapFromBridge = activeId && w.store.roadmap
      ? await w.store.roadmap(activeId) as RoadmapRow[] | undefined
      : undefined;
    const xpFromBridge = activeId && w.store.xpTotal
      ? await w.store.xpTotal(activeId) as number | undefined
      : undefined;
    const roadmap = roadmapFromBridge ?? (mockMode ? readJson<RoadmapRow[]>("roadmap", []) : []);
    const totalXp = xpFromBridge ?? (mockMode ? Number(localStorage.getItem("commitadel:xp") ?? "0") : 0);
    const completedLessons = (progress.lessons ?? [])
      .filter((row) => !row.status || row.status === "completed")
      .map((row) => row.lesson_id)
      .filter((id): id is string => Boolean(id));

    setState({
      ready: true,
      hasProfiles: profiles.length > 0,
      profile: activeId ? { id: activeId, name: profiles.find((p) => p.id === activeId)?.name ?? "Learner" } : null,
      settings,
      courses: content.courses ?? [],
      lessons: content.lessons ?? [],
      completedLessons: completedLessons.length > 0 ? completedLessons : (mockMode ? readJson<string[]>("done", []) : []),
      checkpoints: content.checkpoints ?? [],
      cheatSheets: content.cheatSheets ?? [],
      contentErrors: content.errors ?? [],
      totalXp,
      roadmap,
      mascotMessage: "",
      hasOnboarded: () => localStorage.getItem("commitadel:onboarded") === "1",
      setOnboarded: () => localStorage.setItem("commitadel:onboarded", "1"),
      setActiveTrack: (id) => {
        localStorage.setItem("commitadel:track", id);
        setState((current) => current ? { ...current, activeTrack: id } : current);
      },
      activeTrack: localStorage.getItem("commitadel:track") ?? "python",
      refresh,
      saveSettings: async (patch) => {
        const next = { ...settings, ...patch };
        if (mockMode) localStorage.setItem("commitadel:settings", JSON.stringify(next));
        if (activeId) await w.store.saveSettings(activeId, next);
        await refresh();
      },
      addXp: async (delta, reason, refId) => {
        if (mockMode) {
          const cur = Number(localStorage.getItem("commitadel:xp") ?? "0");
          localStorage.setItem("commitadel:xp", String(cur + delta));
        }
        if (activeId) await w.store.xp(activeId, delta, reason, refId);
        await refresh();
      },
      completeLesson: async (lessonId, xp) => {
        if (mockMode) {
          const done = new Set(readJson<string[]>("done", []));
          done.add(lessonId);
          localStorage.setItem("commitadel:done", JSON.stringify([...done]));
        }
        if (activeId) await w.store.completeLesson(activeId, lessonId, xp);
        await refresh();
      },
      completeStep: async (lessonId, stepId) => { if (activeId) await w.store.completeStep(activeId, lessonId, stepId); },
      saveRoadmap: async (entries) => {
        if (mockMode) localStorage.setItem("commitadel:roadmap", JSON.stringify(entries));
        if (activeId) await w.store.saveRoadmap(activeId, entries);
        await refresh();
      },
      saveQuiz: async (quizId, stage, items, score) => { if (activeId) await w.store.saveQuiz(activeId, quizId, stage, items, score); },
      touchStreak: async () => { if (activeId) await w.store.touchStreak(activeId); },
      scheduleReviews: async (tags) => { if (activeId) await w.store.scheduleReviews(activeId, tags); },
      reviewDone: async (tag, correct) => { if (activeId) await w.store.reviewDone(activeId, tag, correct); },
      starFlashcard: async (cardId) => { if (activeId) await w.store.starFlashcard(activeId, cardId); },
      unlock: async (id) => { if (activeId) await w.store.unlock(activeId, id); },
      exportData: async () => {
        const data = activeId ? await w.store.exportData(activeId) : null;
        if (!data) return;
        await w.fs.saveExport(JSON.stringify(data, null, 2));
      },
      importData: async (data) => { const ok = (await w.store.importData(data)) as boolean; await refresh(); return ok; },
      backup: async () => (await w.store.backup()) as string | null,
      createProfile: async (name) => {
        const p = (await w.store.createProfile(name)) as ProfileSummary;
        localStorage.setItem("commitadel:profile", p.id);
        await refresh();
      },
      checkNow: async () => { await w.updater.checkNow(); },
    });
  }

  useEffect(() => { void refresh(); }, []);

  if (!state) return <div style={{ padding: 40 }}>Loading Commitadel…</div>;
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export function useStore(): StoreState {
  const s = useContext(Ctx);
  if (!s) throw new Error("store missing");
  return s;
}
