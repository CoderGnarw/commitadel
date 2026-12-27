// SPDX-License-Identifier: MIT
// quiz-engine: two-stage placement quiz + review quizzes. Pure logic, no UI (§4.3, §6).

export type GoalId =
  | "games-2d"
  | "games-3d"
  | "websites"
  | "backend"
  | "general"
  | "automate"
  | "exploring";

export const GOAL_TAGS: Record<GoalId, string[]> = {
  "games-2d": ["game-2d", "game-logic", "game-ui"],
  "games-3d": ["game-3d", "game-logic", "game-ui"],
  websites: ["web", "game-ui"],
  backend: ["web-backend", "general", "data"],
  general: ["general", "data"],
  automate: ["general", "data", "web-backend"],
  exploring: ["general"],
};

export type Experience = "never" | "dabbled" | "comfortable";

export interface QuizItem {
  id: string;
  concept: string;
  difficulty: 0 | 1 | 2 | 3;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface QuizResult {
  goals: GoalId[];
  experience: Experience;
  mastery: Record<string, number>; // concept -> 0..1
  level: number; // 0..3 adaptive band
  isTotalBeginner: boolean;
  stage: 1 | 2;
}

/** Stage-1 skill probe bank (8 items, spanning zero → intermediate). */
export const STAGE1_BANK: QuizItem[] = [
  { id: "s1-vars", concept: "variables", difficulty: 0, prompt: "Which line stores 7 in `lives`?", options: ["lives = 7", "lives == 7", "7 = lives"], answer: 0, explanation: "`=` stores; `==` compares." },
  { id: "s1-loops", concept: "loops", difficulty: 1, prompt: "What does `for i in range(3)` do?", options: ["Runs 3 times", "Runs forever", "Runs once"], answer: 0, explanation: "range(3) yields 0, 1, 2 — three iterations." },
  { id: "s1-func", concept: "functions", difficulty: 1, prompt: "What is a function?", options: ["A named, reusable block of steps", "A variable that holds text", "A comment"], answer: 0, explanation: "A function groups steps under a name so you can reuse them." },
  { id: "s1-objects", concept: "objects", difficulty: 2, prompt: "In JS, `{ name: \"Ada\" }` is…", options: ["An object with a `name` property", "A function call", "A loop"], answer: 0, explanation: "Curly braces create an object; `name` is a property." },
  { id: "s1-syntax", concept: "syntax", difficulty: 1, prompt: "Which line is valid Python?", options: ["print(\"hi\")", "print \"hi\"", "print(\"hi\""], answer: 0, explanation: "Python needs parentheses for function calls." },
  { id: "s1-error", concept: "errors", difficulty: 2, prompt: "`NameError: name 'ten' is not defined` usually means…", options: ["You used a name without quotes or defining it", "The file is missing", "The computer is broken"], answer: 0, explanation: "Words need quotes (\"ten\") or a definition first." },
  { id: "s1-types", concept: "types", difficulty: 1, prompt: "What type is `\"42\"` in Python?", options: ["String (text)", "Number", "Boolean"], answer: 0, explanation: "Quotes make it text, even if it looks like a number." },
  { id: "s1-cond", concept: "conditionals", difficulty: 2, prompt: "What prints? `if 1 > 2: print(\"yes\") else: print(\"no\")`", options: ["no", "yes", "nothing"], answer: 0, explanation: "1 is not greater than 2, so the else branch runs." },
];

/** Stage-2 deep-pass bank (adaptive MC + puzzle descriptors). */
export const STAGE2_BANK: QuizItem[] = [
  { id: "s2-closure", concept: "closures", difficulty: 3, prompt: "A closure is…", options: ["A function that remembers its surrounding variables", "A closed file", "A loop that ends"], answer: 0, explanation: "Closures capture variables from where they were defined." },
  { id: "s2-async", concept: "async", difficulty: 3, prompt: "`await` is used to…", options: ["Wait for an async result without blocking", "Create a variable", "Loop forever"], answer: 0, explanation: "await pauses this function until the promise resolves." },
  { id: "s2-oop", concept: "oop", difficulty: 2, prompt: "A class is best described as…", options: ["A blueprint for objects", "A type of loop", "A file format"], answer: 0, explanation: "Classes define the shape and behavior of objects." },
  { id: "s2-api", concept: "apis", difficulty: 2, prompt: "An API is…", options: ["A defined way for programs to ask each other for data", "A type of computer", "A password"], answer: 0, explanation: "APIs are contracts: requests in, data out." },
  { id: "s2-git", concept: "git", difficulty: 1, prompt: "`git commit` does what?", options: ["Saves a snapshot of your work with a message", "Uploads to the internet automatically", "Deletes files"], answer: 0, explanation: "A commit is a labeled snapshot you can return to." },
  { id: "s2-list", concept: "collections", difficulty: 2, prompt: "What is `items[0]`?", options: ["The first item in a list", "The last item", "An error"], answer: 0, explanation: "Lists are zero-indexed: the first item is at position 0." },
];

export interface Puzzle {
  id: string;
  kind: "order" | "predict" | "spot-bug";
  prompt: string;
  lines?: string[];
  answer?: string;
}

/** Stage-2 interactive mini-puzzles (§6.3). */
export const STAGE2_PUZZLES: Puzzle[] = [
  { id: "p-order", kind: "order", prompt: "Order these lines into a working program.", lines: ["print(score)", "score = 0", "score = score + 1"] },
  { id: "p-predict", kind: "predict", prompt: "Predict the output.", answer: "99" },
  { id: "p-spot", kind: "spot-bug", prompt: "Spot the bug in this code.", answer: "missing comma" },
];

/** Adaptive placement: two wrong on a band drops a level, two right raises it (§6.2). */
export function runAdaptive(
  bank: QuizItem[],
  answers: Record<string, number>,
): { mastery: Record<string, number>; level: number; answered: number } {
  const mastery: Record<string, number> = {};
  let level = 1;
  let streakRight = 0;
  let streakWrong = 0;
  let answered = 0;
  // Order bank by difficulty so adaptivity is deterministic.
  const sorted = [...bank].sort((a, b) => a.difficulty - b.difficulty);
  for (const item of sorted) {
    const picked = answers[item.id];
    if (picked === undefined) continue;
    answered++;
    const correct = picked === item.answer;
    mastery[item.concept] = correct ? 1 : 0;
    if (correct) {
      streakRight++;
      streakWrong = 0;
      if (streakRight >= 2 && level < 3) { level++; streakRight = 0; }
    } else {
      streakWrong++;
      streakRight = 0;
      if (streakWrong >= 2 && level > 0) { level--; streakWrong = 0; }
    }
  }
  return { mastery, level, answered };
}

export function buildResult(
  goals: GoalId[],
  experience: Experience,
  answers: Record<string, number>,
  stage: 1 | 2 = 1,
): QuizResult {
  const bank = stage === 2 ? [...STAGE1_BANK, ...STAGE2_BANK] : STAGE1_BANK;
  const { mastery, level, answered } = runAdaptive(bank, answers);
  const totalScore = Object.values(mastery).reduce((a, b) => a + b, 0);
  const isTotalBeginner = answered > 0 && totalScore === 0;
  return { goals, experience, mastery, level, isTotalBeginner, stage };
}

/** Review-session item picker: due concept tags → up to 5 quick items (§7.7). */
export function pickReviewItems(
  bank: QuizItem[],
  dueTags: string[],
  limit = 5,
): QuizItem[] {
  const due = new Set(dueTags);
  const matched = bank.filter((i) => due.has(i.concept));
  return matched.slice(0, limit);
}

/** Leitner-style intervals in days (§7.7): 1 → 3 → 7 → 16 → 35. */
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 16, 35] as const;

export function nextReviewBox(box: number, correct: boolean): number {
  if (correct) return Math.min(box + 1, REVIEW_INTERVALS_DAYS.length - 1);
  return Math.max(box - 1, 0);
}

export function dueDateForBox(box: number, from = new Date()): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + REVIEW_INTERVALS_DAYS[Math.min(box, REVIEW_INTERVALS_DAYS.length - 1)]);
  return d;
}
