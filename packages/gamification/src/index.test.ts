// SPDX-License-Identifier: MIT
import { describe, it, expect } from "vitest";
import { XP, LEVELS, levelForXp, recordActivity, evaluateAchievements, type GamificationStats } from "./index.js";

const baseStats: GamificationStats = {
  lessonsCompleted: 0, debugFixed: 0, testsPassed: 0, commits: 0, capstones: 0,
  corePathsFinished: 0, lessonsInOneSittingUnder10Min: 0, errorExplainerOpens: 0,
  daysSinceBreak: 0, reviewSessionsToday: 0, externalLinksOpened: 0, packsDownloaded: 0,
  quizAverage: 0, streakCurrent: 0, streakLongest: 0, weekendDaysThisMonth: 0,
  streakResets: 0, konamiEntered: false, hourOfLastLesson: 14,
  godotCapstone: false, unityCapstone: false, unrealCapstone: false, toolboxComplete: false,
};

describe("gamification", () => {
  it("XP table matches §8.1 exactly", () => {
    expect(XP).toEqual({
      lessonComplete: 10, microCheckPerfect: 5, chapterCheckpoint: 75,
      exerciseFirstTry: 25, exerciseLater: 10, debugChallenge: 30, teachBack: 10,
      miniProject: 100, capstone: 500, dailyReview: 15, flashcardSession: 10,
      streakDay: 15, coursePackFirstDownload: 5,
    });
  });

  it("levels match §8.2 exactly", () => {
    expect(LEVELS.map((l) => l.xp)).toEqual([0, 100, 300, 700, 1200, 2000, 3200, 5000, 8000, 12000]);
    expect(levelForXp(0).name).toBe("Foundations");
    expect(levelForXp(12000).name).toBe("Legendary Citadel");
    expect(levelForXp(150).level).toBe(2);
  });

  it("streak: consecutive days grow; freeze covers one missed day; two missed days reset", () => {
    let s = { current: 0, longest: 0, lastActiveDate: null as string | null, freezeUsedThisWeek: false };
    s = recordActivity(s, new Date("2026-12-01T10:00:00Z")).state;
    expect(s.current).toBe(1);
    s = recordActivity(s, new Date("2026-12-02T10:00:00Z")).state;
    expect(s.current).toBe(2);
    const frozen = recordActivity(s, new Date("2026-12-04T10:00:00Z"));
    expect(frozen.freezeApplied).toBe(true);
    expect(frozen.state.current).toBe(3);
    const reset = recordActivity(frozen.state, new Date("2026-12-07T10:00:00Z"));
    expect(reset.state.current).toBe(1);
    expect(reset.state.longest).toBe(3);
  });

  it("achievements fire from stats", () => {
    const defs = [
      { id: "first-stone", title: "First Stone", category: "skill" as const, criteria: { lessonsCompleted: 1 } },
      { id: "bug-slayer", title: "Bug Slayer", category: "skill" as const, criteria: { debugFixed: 10 } },
      { id: "night-owl", title: "Night Owl", category: "fun" as const, secret: true, criteria: {} },
    ];
    expect(evaluateAchievements(defs, { ...baseStats, lessonsCompleted: 1 })).toContain("first-stone");
    expect(evaluateAchievements(defs, { ...baseStats, debugFixed: 10 })).toContain("bug-slayer");
    expect(evaluateAchievements(defs, { ...baseStats, hourOfLastLesson: 2, lessonsCompleted: 3 })).toContain("night-owl");
    expect(evaluateAchievements(defs, baseStats)).toEqual([]);
  });
});
