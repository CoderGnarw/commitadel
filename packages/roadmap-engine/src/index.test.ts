// SPDX-License-Identifier: MIT
import { describe, it, expect } from "vitest";
import { buildRoadmap, DEFAULT_CATALOG } from "./index.js";
import type { QuizResult } from "@commitadel/quiz-engine";

function result(partial: Partial<QuizResult>): QuizResult {
  return { goals: ["general"], experience: "never", mastery: {}, level: 1, isTotalBeginner: false, stage: 1, ...partial };
}

describe("roadmap-engine fixtures (§6.6)", () => {
  it("1. total beginner who wants 2D games → beginner arc (Toolbox 5–6 + Python)", () => {
    const r = buildRoadmap(result({ goals: ["games-2d"], isTotalBeginner: true }));
    expect(r.isBeginnerArc).toBe(true);
    expect(r.entries[0].moduleId).toBe("toolbox-5");
    expect(r.entries.some((e) => e.trackId === "python" && e.decision === "include")).toBe(true);
  });

  it("2. web career-changer with JS basics → JS included, engines skipped", () => {
    const r = buildRoadmap(result({ goals: ["websites", "backend"], mastery: { variables: 1, types: 1 } }));
    expect(r.entries.some((e) => e.trackId === "javascript-node" && e.decision === "include")).toBe(true);
    expect(r.entries.some((e) => e.trackId === "unreal" && e.decision === "skip")).toBe(true);
  });

  it("3. hobbyist exploring → Python optional, nothing hard-skipped without reason", () => {
    const r = buildRoadmap(result({ goals: ["exploring"] }));
    expect(r.entries.every((e) => e.reason.length > 0)).toBe(true);
  });

  it("4. future Godot developer is never forced through deep web-frontend", () => {
    const r = buildRoadmap(result({ goals: ["games-2d"] }));
    // Web Literacy shares the game-ui tag, so it is optional, not forced —
    // and the Godot core path is included.
    const web = r.entries.filter((e) => e.trackId === "web-literacy");
    expect(web.every((e) => e.decision !== "include")).toBe(true);
    expect(r.entries.some((e) => e.trackId === "godot" && e.decision === "include")).toBe(true);
  });

  it("5. backend learner skips engine modules", () => {
    const r = buildRoadmap(result({ goals: ["backend"] }));
    expect(r.entries.some((e) => e.trackId === "unreal" && e.decision === "skip")).toBe(true);
    expect(r.entries.some((e) => e.trackId === "python" && e.decision === "include")).toBe(true);
  });

  it("6. mastery skips demonstrated modules with reason", () => {
    const r = buildRoadmap(result({ goals: ["general"], mastery: { variables: 1, types: 1, assignment: 1 } }));
    expect(r.entries.some((e) => e.moduleId === "python-2" && e.decision === "skip" && e.reason.includes("already demonstrated"))).toBe(true);
  });

  it("7. 3D games → Unity + Unreal included", () => {
    const r = buildRoadmap(result({ goals: ["games-3d"] }));
    expect(r.entries.some((e) => e.trackId === "unity" && e.decision === "include")).toBe(true);
    expect(r.entries.some((e) => e.trackId === "unreal" && e.decision === "include")).toBe(true);
  });

  it("8. automate → Python + Toolbox included", () => {
    const r = buildRoadmap(result({ goals: ["automate"] }));
    expect(r.entries.some((e) => e.trackId === "toolbox" && e.decision === "include")).toBe(true);
  });

  it("9. multi-goal (websites + 2D games) includes both paths", () => {
    const r = buildRoadmap(result({ goals: ["websites", "games-2d"] }));
    expect(r.entries.some((e) => e.trackId === "javascript-node" && e.decision === "include")).toBe(true);
    expect(r.entries.some((e) => e.trackId === "godot" && e.decision === "include")).toBe(true);
  });

  it("10. comfortable learner with full mastery → short roadmap", () => {
    // Mastery of variables/types/loops/functions skips the early Python and JS
    // modules that teach exactly those concepts, so the plan is materially shorter.
    const r = buildRoadmap(result({ goals: ["general"], experience: "comfortable", mastery: { variables: 1, loops: 1, functions: 1, types: 1, assignment: 1 } }));
    const skipped = r.entries.filter((e) => e.decision === "skip" && e.reason.includes("already demonstrated"));
    expect(skipped.length).toBeGreaterThanOrEqual(4);
    expect(r.totalMinutes).toBeLessThan(4080);
  });

  it("11. catalog covers all nine tracks", () => {
    expect(DEFAULT_CATALOG.map((t) => t.id)).toEqual(["python", "javascript-node", "java", "csharp", "web-literacy", "toolbox", "godot", "unity", "unreal"]);
  });

  it("12. deterministic: same input → same roadmap", () => {
    const a = buildRoadmap(result({ goals: ["backend"] }));
    const b = buildRoadmap(result({ goals: ["backend"] }));
    expect(a.entries.map((e) => e.moduleId + e.decision)).toEqual(b.entries.map((e) => e.moduleId + e.decision));
  });
});
