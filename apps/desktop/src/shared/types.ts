// SPDX-License-Identifier: MIT
// Shared types between main/preload/renderer.

export interface LessonFrontmatter {
  id: string;
  track: string;
  module: string;
  title: string;
  estMinutes?: number;
  goals?: string[];
  reviewTags?: string[];
  achievementTriggers?: string[];
  media?: MediaRef[];
  lang?: string;
  license?: string;
}

export interface MediaRef {
  type: "diagram" | "screenshot" | "youtube";
  ref?: string;
  alt?: string;
  id?: string;
  title?: string;
  channel?: string;
  note?: string;
}

export interface LessonStep {
  kind: "concept" | "example" | "interactive" | "experiment" | "teachback" | "debug" | "exercise" | "project";
  heading?: string;
  body: string; // markdown
  code?: { language: string; source: string };
  exercise?: Exercise;
  hints?: HintLadder;
}

export interface HintLadder {
  tier1: string;
  tier2: string;
  tier3: string;
}

export interface Exercise {
  id: string;
  language: string;
  starter: string;
  solution?: string;
  tests: TestSpec[];
  hints: HintLadder;
  xp?: number;
}

export interface TestSpec {
  name: string;
  code: string;
  expected?: unknown;
}

export interface Box {
  kind: "why" | "what-breaks-if" | "common-mistake" | "deep-dive" | "try-it";
  title: string;
  body: string;
}

export interface Lesson {
  meta: LessonFrontmatter;
  steps: LessonStep[];
  boxes: Box[];
  microCheck: MicroCheckItem[];
  recap: string[];
  /** Simple-language variant (§5.5), authored as <id>.simple.md. */
  simple?: { lang: string; title: string; body: string };
}

export interface MicroCheckItem {
  id: string;
  kind: "mc" | "predict" | "teachback";
  prompt: string;
  options?: string[];
  answer?: number | string;
  modelAnswer?: string;
}

export interface Course {
  id: string;
  title: string;
  goalTags: string[];
  estHours: number;
  bundled: boolean;
  downloadSizeMB?: number;
  modules: CourseModule[];
  proExtensions: string[];
}

export interface CourseModule {
  id: string;
  title: string;
  estMinutes?: number;
  lessons: string[];
  pro?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  avatarSeed: string;
  createdAt: string;
  language: string;
  settings: Settings;
}

export interface Settings {
  theme: "dark" | "light" | "system";
  accent: string;
  customAccent?: string;
  density: "comfortable" | "compact";
  fontScale: number;
  uiFont: string;
  editorFont: string;
  editorTheme: string;
  dyslexiaFont: boolean;
  simpleLanguage: boolean;
  showMascot: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  reducedMotion: boolean;
  checkUpdates: boolean;
  aiEnabled: boolean;
  aiProvider: "openai" | "anthropic" | "ollama" | null;
  aiBaseUrl: string;
  aiApiKey: string;
  weeklyXpGoal: number;
  autoBackup: boolean;
  backupFolder: string;
  cloudLeaderboard: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  accent: "#4ADE80",
  density: "comfortable",
  fontScale: 100,
  uiFont: "system",
  editorFont: "monospace",
  editorTheme: "vs-dark",
  dyslexiaFont: false,
  simpleLanguage: false,
  showMascot: true,
  soundEnabled: true,
  soundVolume: 30,
  reducedMotion: false,
  checkUpdates: true,
  aiEnabled: false,
  aiProvider: null,
  aiBaseUrl: "",
  aiApiKey: "",
  weeklyXpGoal: 50,
  autoBackup: false,
  backupFolder: "",
  cloudLeaderboard: false,
};

export interface XpEntry { delta: number; reason: string; refId: string; createdAt: string; }
export interface UnlockEntry { achievementId: string; unlockedAt: string; seen: boolean; }
export interface StreakEntry { current: number; longest: number; lastActiveDate: string | null; freezeUsedThisWeek: boolean; }
export interface ReviewItem { conceptTag: string; dueAt: string; box: number; }
