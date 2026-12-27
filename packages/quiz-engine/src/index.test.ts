// SPDX-License-Identifier: MIT
import { describe, it, expect } from "vitest";
import { buildResult, runAdaptive, STAGE1_BANK, pickReviewItems, nextReviewBox, REVIEW_INTERVALS_DAYS } from "./index.js";

describe("quiz-engine", () => {
  it("detects a total beginner (all wrong)", () => {
    const answers: Record<string, number> = {};
    for (const i of STAGE1_BANK) answers[i.id] = (i.answer + 1) % i.options.length;
    const r = buildResult(["games-2d"], "never", answers);
    expect(r.isTotalBeginner).toBe(true);
    expect(r.level).toBe(0);
  });

  it("rewards a strong learner with a high level", () => {
    const answers: Record<string, number> = {};
    for (const i of STAGE1_BANK) answers[i.id] = i.answer;
    const r = buildResult(["websites"], "comfortable", answers);
    expect(r.isTotalBeginner).toBe(false);
    expect(r.level).toBeGreaterThanOrEqual(2);
    expect(r.mastery["variables"]).toBe(1);
  });

  it("adapts down after two wrong in a row", () => {
    const { level } = runAdaptive(STAGE1_BANK, { "s1-vars": 1, "s1-loops": 1 });
    expect(level).toBe(0);
  });

  it("picks review items only for due tags", () => {
    const items = pickReviewItems(STAGE1_BANK, ["variables"]);
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((i) => i.concept === "variables")).toBe(true);
  });

  it("Leitner boxes follow 1/3/7/16/35 schedule", () => {
    expect(REVIEW_INTERVALS_DAYS).toEqual([1, 3, 7, 16, 35]);
    expect(nextReviewBox(0, true)).toBe(1);
    expect(nextReviewBox(4, true)).toBe(4);
    expect(nextReviewBox(2, false)).toBe(1);
  });
});
