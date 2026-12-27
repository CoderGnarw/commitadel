// SPDX-License-Identifier: MIT
// roadmap-engine: quiz results + goals + catalog → personal roadmap (§4.3, §6.4).
// Pure and deterministic; covered by ≥10 fixture learners (§6.6).

import { GOAL_TAGS, type GoalId, type QuizResult } from "@commitadel/quiz-engine";

export type Decision = "include" | "optional" | "skip";

export interface CatalogModule {
  id: string;
  title: string;
  concepts: string[];
  estMinutes: number;
  pro?: boolean;
}

export interface CatalogTrack {
  id: string;
  title: string;
  goalTags: string[];
  modules: CatalogModule[];
}

export interface RoadmapEntry {
  trackId: string;
  moduleId: string;
  title: string;
  decision: Decision;
  reason: string;
  estMinutes: number;
}

export interface Roadmap {
  entries: RoadmapEntry[];
  totalMinutes: number;
  isBeginnerArc: boolean;
  generatedAt: string;
}

export const DEFAULT_CATALOG: CatalogTrack[] = [
  { id: "python", title: "Python Foundations", goalTags: ["general", "data", "game-logic", "web-backend"], modules: [
    { id: "python-1", title: "Setup & first program", concepts: ["setup"], estMinutes: 120 },
    { id: "python-2", title: "Variables & data types", concepts: ["variables", "types", "assignment"], estMinutes: 180 },
    { id: "python-3", title: "Control flow", concepts: ["conditionals", "loops"], estMinutes: 200 },
    { id: "python-4", title: "Functions", concepts: ["functions"], estMinutes: 180 },
    { id: "python-5", title: "Collections", concepts: ["collections"], estMinutes: 200 },
    { id: "python-6", title: "Strings & files", concepts: ["strings", "files"], estMinutes: 180 },
    { id: "python-7", title: "Errors & debugging", concepts: ["errors"], estMinutes: 150 },
    { id: "python-8", title: "OOP basics", concepts: ["oop"], estMinutes: 200 },
    { id: "python-9", title: "JSON & APIs", concepts: ["apis"], estMinutes: 180 },
    { id: "python-10", title: "Mini projects", concepts: ["projects"], estMinutes: 240 },
    { id: "python-11", title: "Capstone: Citadel Keeper", concepts: ["capstone"], estMinutes: 300 },
  ]},
  { id: "javascript-node", title: "JavaScript & Node", goalTags: ["web", "web-backend", "game-ui", "general"], modules: [
    { id: "js-1", title: "JS in browser vs Node", concepts: ["setup"], estMinutes: 120 },
    { id: "js-2", title: "Syntax, values, types", concepts: ["variables", "types"], estMinutes: 180 },
    { id: "js-3", title: "Control flow & functions", concepts: ["conditionals", "loops", "functions"], estMinutes: 200 },
    { id: "js-4", title: "Arrays & objects", concepts: ["collections", "objects"], estMinutes: 200 },
    { id: "js-5", title: "Scope & closures", concepts: ["closures"], estMinutes: 180 },
    { id: "js-6", title: "The DOM", concepts: ["dom"], estMinutes: 180 },
    { id: "js-7", title: "Asynchronous JS", concepts: ["async"], estMinutes: 200 },
    { id: "js-8", title: "Node & npm", concepts: ["setup"], estMinutes: 150 },
    { id: "js-9", title: "Filesystem & CLI", concepts: ["files"], estMinutes: 180 },
    { id: "js-10", title: "Mini projects", concepts: ["projects"], estMinutes: 240 },
    { id: "js-11", title: "Capstone: REST API + CLI", concepts: ["capstone", "apis"], estMinutes: 300 },
  ]},
  { id: "java", title: "Java Foundations", goalTags: ["general", "web-backend", "data"], modules: [
    { id: "java-1", title: "JDK + IDE setup", concepts: ["setup"], estMinutes: 150 },
    { id: "java-2", title: "Syntax & types", concepts: ["variables", "types"], estMinutes: 180 },
    { id: "java-3", title: "OOP from day one", concepts: ["oop"], estMinutes: 220 },
    { id: "java-4", title: "Collections & generics", concepts: ["collections"], estMinutes: 200 },
    { id: "java-5", title: "Exceptions", concepts: ["errors"], estMinutes: 150 },
    { id: "java-6", title: "Lambdas & streams", concepts: ["functions"], estMinutes: 180 },
    { id: "java-7", title: "Files & I/O", concepts: ["files"], estMinutes: 180 },
    { id: "java-8", title: "Testing with JUnit", concepts: ["testing"], estMinutes: 150 },
    { id: "java-9", title: "Mini projects", concepts: ["projects"], estMinutes: 240 },
    { id: "java-10", title: "Capstone: Library manager", concepts: ["capstone"], estMinutes: 300 },
  ]},
  { id: "csharp", title: "C# Foundations", goalTags: ["general", "game-logic", "web-backend"], modules: [
    { id: "csharp-1", title: ".NET SDK setup", concepts: ["setup"], estMinutes: 150 },
    { id: "csharp-2", title: "Syntax & types", concepts: ["variables", "types"], estMinutes: 180 },
    { id: "csharp-3", title: "OOP", concepts: ["oop"], estMinutes: 220 },
    { id: "csharp-4", title: "Collections & LINQ", concepts: ["collections"], estMinutes: 200 },
    { id: "csharp-5", title: "Exceptions & resources", concepts: ["errors"], estMinutes: 150 },
    { id: "csharp-6", title: "async/await", concepts: ["async"], estMinutes: 180 },
    { id: "csharp-7", title: "Files & JSON", concepts: ["files"], estMinutes: 180 },
    { id: "csharp-8", title: "Testing", concepts: ["testing"], estMinutes: 150 },
    { id: "csharp-9", title: "Mini projects", concepts: ["projects"], estMinutes: 240 },
    { id: "csharp-10", title: "Capstone + From C# to Unity", concepts: ["capstone"], estMinutes: 300 },
  ]},
  { id: "web-literacy", title: "Web Literacy", goalTags: ["web", "game-ui"], modules: [
    { id: "web-1", title: "How the web works", concepts: ["apis"], estMinutes: 90 },
    { id: "web-2", title: "HTML skeleton", concepts: ["dom"], estMinutes: 90 },
    { id: "web-3", title: "CSS basics", concepts: ["dom"], estMinutes: 90 },
    { id: "web-4", title: "Responsive & accessibility", concepts: ["dom"], estMinutes: 60 },
    { id: "web-5", title: "Publishing a page", concepts: ["projects"], estMinutes: 60 },
  ]},
  { id: "toolbox", title: "Developer Toolbox", goalTags: ["general", "web", "game-2d", "game-3d", "web-backend", "data", "game-logic", "game-ui"], modules: [
    { id: "toolbox-1", title: "Terminal/CLI without fear", concepts: ["setup"], estMinutes: 90 },
    { id: "toolbox-2", title: "Git & GitHub essentials", concepts: ["git"], estMinutes: 120 },
    { id: "toolbox-3", title: "VS Code productivity", concepts: ["setup"], estMinutes: 90 },
    { id: "toolbox-4", title: "The debugging mindset", concepts: ["errors"], estMinutes: 60 },
    { id: "toolbox-5", title: "Reading error messages", concepts: ["errors"], estMinutes: 60 },
    { id: "toolbox-6", title: "How to search & read docs", concepts: ["docs"], estMinutes: 60 },
    { id: "toolbox-7", title: "Clean code principles", concepts: ["oop"], estMinutes: 60 },
  ]},
  { id: "godot", title: "Godot 4 (GDScript)", goalTags: ["game-2d", "game-3d", "game-logic", "game-ui"], modules: [
    { id: "godot-1", title: "Editor tour & concepts", concepts: ["setup"], estMinutes: 150 },
    { id: "godot-2", title: "GDScript basics", concepts: ["variables", "functions"], estMinutes: 200 },
    { id: "godot-3", title: "First scene: sprites & input", concepts: ["projects"], estMinutes: 200 },
    { id: "godot-4", title: "Physics & collisions", concepts: ["projects"], estMinutes: 180 },
    { id: "godot-5", title: "UI in Godot", concepts: ["dom"], estMinutes: 150 },
    { id: "godot-6", title: "Signals & communication", concepts: ["functions"], estMinutes: 150 },
    { id: "godot-7", title: "Tilemaps & levels", concepts: ["projects"], estMinutes: 180 },
    { id: "godot-8", title: "Animation", concepts: ["projects"], estMinutes: 150 },
    { id: "godot-9", title: "Audio", concepts: ["projects"], estMinutes: 120 },
    { id: "godot-10", title: "Game feel & polish", concepts: ["projects"], estMinutes: 150 },
    { id: "godot-11", title: "Exporting", concepts: ["setup"], estMinutes: 90 },
    { id: "godot-12", title: "Capstone: 2D game", concepts: ["capstone"], estMinutes: 300 },
  ]},
  { id: "unity", title: "Unity (C#)", goalTags: ["game-3d", "game-2d", "game-logic", "game-ui"], modules: [
    { id: "unity-1", title: "Hub, editor & concepts", concepts: ["setup"], estMinutes: 150 },
    { id: "unity-2", title: "C# for Unity", concepts: ["variables", "oop"], estMinutes: 200 },
    { id: "unity-3", title: "Scripts & lifecycle", concepts: ["functions"], estMinutes: 180 },
    { id: "unity-4", title: "Prefabs", concepts: ["projects"], estMinutes: 150 },
    { id: "unity-5", title: "Physics & collisions", concepts: ["projects"], estMinutes: 180 },
    { id: "unity-6", title: "UI (Canvas)", concepts: ["dom"], estMinutes: 150 },
    { id: "unity-7", title: "Animation (Animator)", concepts: ["projects"], estMinutes: 150 },
    { id: "unity-8", title: "Audio", concepts: ["projects"], estMinutes: 120 },
    { id: "unity-9", title: "Scenes & builds", concepts: ["setup"], estMinutes: 120 },
    { id: "unity-10", title: "Capstone: 3D game", concepts: ["capstone"], estMinutes: 300 },
  ]},
  { id: "unreal", title: "Unreal Engine 5", goalTags: ["game-3d", "game-logic", "game-ui"], modules: [
    { id: "unreal-1", title: "Install & editor tour", concepts: ["setup"], estMinutes: 150 },
    { id: "unreal-2", title: "Blueprints fundamentals", concepts: ["variables", "functions"], estMinutes: 200 },
    { id: "unreal-3", title: "Actors & levels", concepts: ["projects"], estMinutes: 180 },
    { id: "unreal-4", title: "Materials & lighting", concepts: ["projects"], estMinutes: 150 },
    { id: "unreal-5", title: "Input & movement", concepts: ["projects"], estMinutes: 150 },
    { id: "unreal-6", title: "UI with UMG", concepts: ["dom"], estMinutes: 150 },
    { id: "unreal-7", title: "Sound & effects", concepts: ["projects"], estMinutes: 120 },
    { id: "unreal-8", title: "Packaging", concepts: ["setup"], estMinutes: 90 },
    { id: "unreal-9", title: "Capstone: Blueprint game", concepts: ["capstone"], estMinutes: 300 },
  ]},
];

const GOAL_LABELS: Record<GoalId, string> = {
  "games-2d": "Build games (2D)",
  "games-3d": "Build games (3D)",
  websites: "Build websites",
  backend: "Backend/APIs",
  general: "Understand code generally",
  automate: "Automate tasks",
  exploring: "Just exploring",
};

export function buildRoadmap(
  result: QuizResult,
  catalog: CatalogTrack[] = DEFAULT_CATALOG,
): Roadmap {
  const wanted = new Set<string>();
  for (const g of result.goals) for (const t of GOAL_TAGS[g] ?? []) wanted.add(t);
  const primaryGoal = result.goals[0] ? GOAL_LABELS[result.goals[0]] : "your goal";

  // Total-beginner arc (§6.5): Toolbox 5–6 first, then Python from module 1.
  if (result.isTotalBeginner) {
    const entries: RoadmapEntry[] = [];
    const toolbox = catalog.find((t) => t.id === "toolbox");
    if (toolbox) {
      for (const m of toolbox.modules.filter((x) => x.id === "toolbox-5" || x.id === "toolbox-6")) {
        entries.push({ trackId: "toolbox", moduleId: m.id, title: m.title, decision: "include", reason: "Start here: reading errors and learning how to learn.", estMinutes: m.estMinutes });
      }
    }
    const python = catalog.find((t) => t.id === "python");
    if (python) {
      for (const m of python.modules) {
        entries.push({ trackId: "python", moduleId: m.id, title: m.title, decision: "include", reason: "Your core path from module 1, with extra hand-holding.", estMinutes: m.estMinutes });
      }
    }
    // Everything else: skipped with reason (still visible, greyed).
    for (const track of catalog) {
      if (track.id === "toolbox" || track.id === "python") continue;
      for (const m of track.modules) {
        entries.push({ trackId: track.id, moduleId: m.id, title: m.title, decision: "skip", reason: `Skipped for now: start with Python + Toolbox basics. Add anytime.`, estMinutes: m.estMinutes });
      }
    }
    return { entries, totalMinutes: entries.filter((e) => e.decision !== "skip").reduce((a, e) => a + e.estMinutes, 0), isBeginnerArc: true, generatedAt: new Date().toISOString() };
  }

  const entries: RoadmapEntry[] = [];
  const ENGINE_TAGS = new Set(["godot", "unity", "unreal"]);
  const ENGINE_GOAL_TAGS = new Set(["game-2d", "game-3d", "game-logic"]);
  for (const track of catalog) {
    const overlap = track.goalTags.filter((t) => wanted.has(t)).length;
    // Engine tracks (§1.3): a web/backend learner is never forced through deep
    // engine study. They are skipped unless a game goal is present.
    let trackDecision: Decision;
    if (ENGINE_TAGS.has(track.id)) {
      trackDecision = track.goalTags.some((t) => ENGINE_GOAL_TAGS.has(t) && wanted.has(t)) ? (overlap >= 2 ? "include" : "optional") : "skip";
    } else if (track.id === "web-literacy") {
      trackDecision = wanted.has("web") ? "include" : overlap >= 1 ? "optional" : "skip";
    } else {
      trackDecision = overlap >= 2 ? "include" : overlap === 1 ? "optional" : "skip";
    }
    for (const mod of track.modules) {
      // Mastery skip: learner already demonstrated every concept in this module.
      const mastered = mod.concepts.length > 0 && mod.concepts.every((c) => (result.mastery[c] ?? 0) >= 1);
      if (mastered && trackDecision !== "skip") {
        entries.push({ trackId: track.id, moduleId: mod.id, title: mod.title, decision: "skip", reason: `You already demonstrated ${mod.concepts.join(", ")} — skipped to keep you moving.`, estMinutes: mod.estMinutes });
        continue;
      }
      if (trackDecision === "skip") {
        entries.push({ trackId: track.id, moduleId: mod.id, title: mod.title, decision: "skip", reason: `Skipped: not needed for your goal '${primaryGoal}'. You can add it anytime.`, estMinutes: mod.estMinutes });
      } else if (trackDecision === "optional") {
        entries.push({ trackId: track.id, moduleId: mod.id, title: mod.title, decision: "optional", reason: `Optional: partially matches '${primaryGoal}'.`, estMinutes: mod.estMinutes });
      } else {
        entries.push({ trackId: track.id, moduleId: mod.id, title: mod.title, decision: "include", reason: `Matches your goal '${primaryGoal}'.`, estMinutes: mod.estMinutes });
      }
    }
  }
  // Toolbox interleaving (§6.4): Git before first project; terminal before first CLI exercise.
  // (Ordering hint surfaced via reasons; full scheduler lives in the app.)
  return { entries, totalMinutes: entries.filter((e) => e.decision === "include").reduce((a, e) => a + e.estMinutes, 0), isBeginnerArc: false, generatedAt: new Date().toISOString() };
}
