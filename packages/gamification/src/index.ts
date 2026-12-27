// SPDX-License-Identifier: MIT
// gamification: single source of truth for XP, levels, streaks, achievements (§4.3, §8).

/** XP values — exact per §8.1. */
export const XP = {
  lessonComplete: 10,
  microCheckPerfect: 5,
  chapterCheckpoint: 75,
  exerciseFirstTry: 25,
  exerciseLater: 10,
  debugChallenge: 30,
  teachBack: 10,
  miniProject: 100,
  capstone: 500,
  dailyReview: 15,
  flashcardSession: 10,
  streakDay: 15,
  coursePackFirstDownload: 5,
} as const;

export type XpReason = keyof typeof XP;

/** Levels — exact per §8.2. */
export const LEVELS = [
  { level: 1, name: "Foundations", xp: 0 },
  { level: 2, name: "Outpost", xp: 100 },
  { level: 3, name: "Palisade", xp: 300 },
  { level: 4, name: "Stone Walls", xp: 700 },
  { level: 5, name: "Gatehouse", xp: 1200 },
  { level: 6, name: "Bastion", xp: 2000 },
  { level: 7, name: "Inner Keep", xp: 3200 },
  { level: 8, name: "Grand Citadel", xp: 5000 },
  { level: 9, name: "Fortress", xp: 8000 },
  { level: 10, name: "Legendary Citadel", xp: 12000 },
] as const;

export function levelForXp(xp: number): { level: number; name: string; nextXp: number | null; progress: number } {
  let current: (typeof LEVELS)[number] = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xp) current = l;
  const idx = LEVELS.findIndex((l) => l.level === current.level);
  const next = LEVELS[idx + 1] ?? null;
  const progress = next ? (xp - current.xp) / (next.xp - current.xp) : 1;
  return { level: current.level, name: current.name, nextXp: next?.xp ?? null, progress: Math.min(Math.max(progress, 0), 1) };
}

export interface StreakState {
  current: number;
  longest: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  freezeUsedThisWeek: boolean;
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function diffDays(a: string, b: string): number {
  const ms = Date.parse(a) - Date.parse(b);
  return Math.round(ms / 86400000);
}

/**
 * Streak logic (§8.4): a day counts on any activity; one freeze day per week
 * auto-applied; resets only after two consecutive missed days.
 */
export function recordActivity(state: StreakState, today = new Date()): { state: StreakState; counted: boolean; freezeApplied: boolean } {
  const todayKey = dayKey(today);
  if (state.lastActiveDate === todayKey) return { state, counted: false, freezeApplied: false };
  if (!state.lastActiveDate) {
    return { state: { current: 1, longest: Math.max(1, state.longest), lastActiveDate: todayKey, freezeUsedThisWeek: false }, counted: true, freezeApplied: false };
  }
  const gap = diffDays(todayKey, state.lastActiveDate);
  if (gap === 1) {
    const current = state.current + 1;
    return { state: { current, longest: Math.max(current, state.longest), lastActiveDate: todayKey, freezeUsedThisWeek: state.freezeUsedThisWeek }, counted: true, freezeApplied: false };
  }
  if (gap === 2 && !state.freezeUsedThisWeek) {
    // One missed day → freeze day covers it; streak continues.
    const current = state.current + 1;
    return { state: { current, longest: Math.max(current, state.longest), lastActiveDate: todayKey, freezeUsedThisWeek: true }, counted: true, freezeApplied: true };
  }
  // Two+ consecutive missed days → reset (Phoenix achievement makes this positive).
  return { state: { current: 1, longest: state.longest, lastActiveDate: todayKey, freezeUsedThisWeek: false }, counted: true, freezeApplied: false };
}

export interface AchievementDef {
  id: string;
  title: string;
  category: "skill" | "fun" | "consistency";
  secret?: boolean;
  criteria: Record<string, unknown>;
}

export interface GamificationStats {
  lessonsCompleted: number;
  debugFixed: number;
  testsPassed: number;
  commits: number;
  capstones: number;
  corePathsFinished: number;
  lessonsInOneSittingUnder10Min: number;
  errorExplainerOpens: number;
  daysSinceBreak: number;
  reviewSessionsToday: number;
  externalLinksOpened: number;
  packsDownloaded: number;
  quizAverage: number;
  streakCurrent: number;
  streakLongest: number;
  weekendDaysThisMonth: number;
  streakResets: number;
  konamiEntered: boolean;
  hourOfLastLesson: number;
  godotCapstone: boolean;
  unityCapstone: boolean;
  unrealCapstone: boolean;
  toolboxComplete: boolean;
}

export function evaluateAchievements(defs: AchievementDef[], stats: GamificationStats): string[] {
  const unlocked: string[] = [];
  for (const def of defs) {
    const c = def.criteria as Record<string, number | boolean | string>;
    const check = (key: string, stat: number): boolean => {
      const need = c[key];
      return typeof need === "number" ? stat >= need : false;
    };
    let ok = false;
    switch (def.id) {
      case "first-stone": ok = check("lessonsCompleted", stats.lessonsCompleted); break;
      case "bug-slayer": ok = check("debugFixed", stats.debugFixed); break;
      case "test-pilot": ok = check("testsPassed", stats.testsPassed); break;
      case "git-keeper": ok = check("commits", stats.commits); break;
      case "architect": ok = check("capstones", stats.capstones); break;
      case "full-citadel": ok = check("corePathsFinished", stats.corePathsFinished); break;
      case "marathon-mind": ok = check("lessonsCompleted", stats.lessonsCompleted); break;
      case "question-master": ok = stats.quizAverage >= 90; break;
      case "night-owl": ok = stats.hourOfLastLesson >= 0 && stats.hourOfLastLesson < 5 && stats.lessonsCompleted > 0; break;
      case "rubber-duck": ok = check("errorExplainerOpens", stats.errorExplainerOpens); break;
      case "comeback-kid": ok = stats.daysSinceBreak >= 7; break;
      case "green-flash": ok = check("lessonsInOneSittingUnder10Min", stats.lessonsInOneSittingUnder10Min); break;
      case "konami-wyrm": ok = stats.konamiEntered; break;
      case "wall-drill": ok = check("reviewSessionsToday", stats.reviewSessionsToday); break;
      case "explorer": ok = check("externalLinksOpened", stats.externalLinksOpened); break;
      case "pack-mule": ok = check("packsDownloaded", stats.packsDownloaded); break;
      case "campfire": ok = check("streakCurrent", stats.streakCurrent); break;
      case "banner-raised": ok = check("streakCurrent", stats.streakCurrent); break;
      case "stonemason": ok = check("streakCurrent", stats.streakCurrent); break;
      case "unbroken-wall": ok = check("streakCurrent", stats.streakCurrent); break;
      case "phoenix": ok = check("streakResets", stats.streakResets); break;
      case "weekend-builder": ok = check("weekendDaysThisMonth", stats.weekendDaysThisMonth); break;
      case "game-maker": ok = stats.godotCapstone; break;
      case "component-crafter": ok = stats.unityCapstone; break;
      case "blueprint-baron": ok = stats.unrealCapstone; break;
      case "toolbox-titan": ok = stats.toolboxComplete; break;
      case "polyglot-mason": ok = check("corePathsFinished", stats.corePathsFinished); break;
      default: {
        // Generic counter criteria: { stat: "debugFixed", min: 10 }
        const statName = c["stat"] as string | undefined;
        const min = c["min"] as number | undefined;
        if (statName && typeof min === "number") {
          const val = (stats as unknown as Record<string, number>)[statName] ?? 0;
          ok = val >= min;
        }
      }
    }
    if (ok) unlocked.push(def.id);
  }
  return unlocked;
}
