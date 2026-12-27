// SPDX-License-Identifier: MIT
import { describe, it, expect } from "vitest";
import { validate, schemas } from "./index.js";

describe("content-schema", () => {
  it("accepts a valid lesson frontmatter (Section 17 shape)", () => {
    const fm = {
      id: "python-2-1",
      track: "python",
      module: "python-2",
      title: "Variables — giving names to things",
      estMinutes: 25,
      goals: ["general", "data"],
      reviewTags: ["variables", "types", "assignment"],
      achievementTriggers: ["first-stone"],
      media: [{ type: "youtube", id: "abc", title: "t" }],
    };
    expect(validate(schemas.lessonFrontmatter, fm).ok).toBe(true);
  });

  it("rejects lesson frontmatter missing required fields", () => {
    expect(validate(schemas.lessonFrontmatter, { id: "x" }).ok).toBe(false);
  });

  it("validates quiz items, hint ladders, exercises, courses, achievements, glossary", () => {
    expect(validate(schemas.quizItem, { id: "q1", kind: "mc", prompt: "?", options: ["a", "b"], answer: 0 }).ok).toBe(true);
    expect(validate(schemas.quizItem, { id: "q1", kind: "nope" }).ok).toBe(false);
    expect(validate(schemas.hintLadder, { tier1: "a", tier2: "b", tier3: "c" }).ok).toBe(true);
    expect(validate(schemas.hintLadder, { tier1: "a" }).ok).toBe(false);
    expect(validate(schemas.exercise, { id: "e1", language: "python", starter: "x=1" }).ok).toBe(true);
    expect(validate(schemas.course, { id: "python", title: "Python", goalTags: ["general"] }).ok).toBe(true);
    expect(validate(schemas.achievement, { id: "first-stone", title: "First Stone", category: "skill" }).ok).toBe(true);
    expect(validate(schemas.glossaryEntry, { term: "variable", definition: "A named box." }).ok).toBe(true);
  });
});
