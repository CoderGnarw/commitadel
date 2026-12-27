// SPDX-License-Identifier: MIT
// content-schema: JSON Schemas + validators for all Commitadel content (§4.5).
// Every content file validates against these schemas (app loader + CI + tools).
import Ajv, { type ErrorObject } from "ajv";

export const STEP_KINDS = [
  "concept",
  "example",
  "interactive",
  "experiment",
  "teachback",
  "debug",
  "exercise",
  "project",
] as const;

export const BOX_KINDS = [
  "why",
  "what-breaks-if",
  "common-mistake",
  "deep-dive",
  "try-it",
] as const;

export const MEDIA_TYPES = ["diagram", "screenshot", "youtube"] as const;

export const lessonFrontmatterSchema = {
  $id: "lesson-frontmatter",
  type: "object",
  required: ["id", "track", "module", "title"],
  properties: {
    id: { type: "string", pattern: "^[a-z0-9][a-z0-9-]*$" },
    track: { type: "string", minLength: 1 },
    module: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    estMinutes: { type: "number", minimum: 1, maximum: 240 },
    goals: { type: "array", items: { type: "string" } },
    reviewTags: { type: "array", items: { type: "string" } },
    achievementTriggers: { type: "array", items: { type: "string" } },
    media: {
      type: "array",
      items: {
        type: "object",
        required: ["type"],
        properties: {
          type: { type: "string", enum: [...MEDIA_TYPES] },
          ref: { type: "string" },
          alt: { type: "string" },
          id: { type: "string" },
          title: { type: "string" },
          channel: { type: "string" },
          note: { type: "string" },
        },
      },
    },
    license: { type: "string" },
    simple: { type: "boolean" },
    lang: { type: "string" },
  },
  additionalProperties: true,
} as const;

export const quizItemSchema = {
  $id: "quiz-item",
  type: "object",
  required: ["id", "kind"],
  properties: {
    id: { type: "string", minLength: 1 },
    kind: { type: "string", enum: ["mc", "predict", "teachback", "order", "spot-bug"] },
    prompt: { type: "string" },
    options: { type: "array", items: { type: "string" } },
    answer: {},
    explanation: { type: "string" },
    conceptTag: { type: "string" },
    difficulty: { type: "number", minimum: 0, maximum: 3 },
  },
  additionalProperties: true,
} as const;

export const hintLadderSchema = {
  $id: "hint-ladder",
  type: "object",
  required: ["tier1", "tier2", "tier3"],
  properties: {
    tier1: { type: "string", minLength: 1 },
    tier2: { type: "string", minLength: 1 },
    tier3: { type: "string", minLength: 1 },
  },
  additionalProperties: true,
} as const;

export const exerciseSchema = {
  $id: "exercise",
  type: "object",
  required: ["id", "language", "starter"],
  properties: {
    id: { type: "string", minLength: 1 },
    language: { type: "string", enum: ["python", "javascript", "java", "csharp", "gdscript", "text"] },
    starter: { type: "string" },
    solution: { type: "string" },
    tests: {
      type: "array",
      items: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          code: { type: "string" },
          expected: {},
        },
        additionalProperties: true,
      },
    },
    hints: hintLadderSchema,
    xp: { type: "number", minimum: 0 },
  },
  additionalProperties: true,
} as const;

export const courseSchema = {
  $id: "course",
  type: "object",
  required: ["id", "title", "goalTags"],
  properties: {
    id: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    goalTags: { type: "array", items: { type: "string" }, minItems: 1 },
    estHours: { type: "number", minimum: 0 },
    bundled: { type: "boolean" },
    downloadSizeMB: { type: "number", minimum: 0 },
    modules: {
      type: "array",
      items: {
        type: "object",
        required: ["id", "title"],
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          estMinutes: { type: "number" },
          lessons: { type: "array", items: { type: "string" } },
          pro: { type: "boolean" },
        },
        additionalProperties: true,
      },
    },
    proExtensions: { type: "array", items: { type: "string" } },
  },
  additionalProperties: true,
} as const;

export const achievementSchema = {
  $id: "achievement",
  type: "object",
  required: ["id", "title", "category"],
  properties: {
    id: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    description: { type: "string" },
    category: { type: "string", enum: ["skill", "fun", "consistency"] },
    secret: { type: "boolean" },
    icon: { type: "string" },
    criteria: { type: "object", additionalProperties: true },
  },
  additionalProperties: true,
} as const;

export const checkpointSchema = {
  $id: "checkpoint",
  type: "object",
  required: ["id", "track", "module", "items"],
  properties: {
    id: { type: "string", minLength: 1 },
    track: { type: "string" },
    module: { type: "string" },
    estMinutes: { type: "number" },
    items: { type: "array", items: quizItemSchema },
    debug: {
      type: "object",
      required: ["language", "starter"],
      properties: {
        language: { type: "string" },
        starter: { type: "string" },
        solution: { type: "string" },
        brokenOutput: { type: "string" },
        hints: hintLadderSchema,
      },
      additionalProperties: true,
    },
  },
  additionalProperties: true,
} as const;

export const glossaryEntrySchema = {
  $id: "glossary-entry",
  type: "object",
  required: ["term", "definition"],
  properties: {
    term: { type: "string", minLength: 1 },
    definition: { type: "string", minLength: 1 },
    lang: { type: "string" },
    seeAlso: { type: "array", items: { type: "string" } },
  },
  additionalProperties: true,
} as const;

const ajv = new Ajv({ strict: false, allErrors: true });

export function validate(
  schema: object,
  data: unknown,
): { ok: boolean; errors: ErrorObject[] } {
  const v = ajv.compile(schema);
  const ok = v(data) as boolean;
  return { ok, errors: ok ? [] : (v.errors ?? []) };
}

export const schemas = {
  lessonFrontmatter: lessonFrontmatterSchema,
  quizItem: quizItemSchema,
  hintLadder: hintLadderSchema,
  exercise: exerciseSchema,
  course: courseSchema,
  checkpoint: checkpointSchema,
  achievement: achievementSchema,
  glossaryEntry: glossaryEntrySchema,
};
