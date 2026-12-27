// SPDX-License-Identifier: MIT
// Placement quiz, two stages (§6). Friendly, no failing; Patch introduces it.
import React, { useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { buildResult, STAGE1_BANK, STAGE2_BANK, STAGE2_PUZZLES, GOAL_TAGS, type GoalId } from "@commitadel/quiz-engine";
import { buildRoadmap } from "@commitadel/roadmap-engine";
import type { Toast } from "../components/Toast.js";

const GOALS: { id: GoalId; key: string }[] = [
  { id: "games-2d", key: "goal.games2d" },
  { id: "games-3d", key: "goal.games3d" },
  { id: "websites", key: "goal.websites" },
  { id: "backend", key: "goal.backend" },
  { id: "general", key: "goal.general" },
  { id: "automate", key: "goal.automate" },
  { id: "exploring", key: "goal.exploring" },
];

export function QuizScreen({ onDone, toast }: { onDone: () => void; toast?: ToastFn }) {
  const store = useStore();
  const { t } = useI18n();
  const [stage, setStage] = useState<1 | 2>(1);
  const [goals, setGoals] = useState<GoalId[]>(["general"]);
  const [experience, setExperience] = useState<"never" | "dabbled" | "comfortable">("never");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [puzzleAnswers, setPuzzleAnswers] = useState<Record<string, string>>({});
  const [qIndex, setQIndex] = useState(0);

  const bank = stage === 1 ? STAGE1_BANK : STAGE2_BANK;
  // qIndex 0 = goals/experience; questions are bank[qIndex - 1].
  const current = qIndex >= 1 ? bank[qIndex - 1] : undefined;
  const questionNumber = Math.max(0, qIndex - 1);
  const isLastQuestion = qIndex === bank.length;

  async function finish(stageAnswers: Record<string, number>, st: 1 | 2) {
    const result = buildResult(goals, experience, stageAnswers, st);
    await store.saveQuiz("placement", st, stageAnswers, Object.keys(stageAnswers).length);
    await store.saveRoadmap(buildRoadmap(result).entries);
    onDone();
  }

  return (
    <div style={{ maxWidth: 640 }} className="card">
      <div className="small" style={{ marginBottom: 8 }}>{t("quiz.stage", { stage })}</div>
      {stage === 1 && qIndex === 0 && (
        <div>
          <h2>{t("quiz.goals")}</h2>
          <div className="quiz-goal">
            {GOALS.map((g) => (
              <label key={g.id}>
                <input type="checkbox" checked={goals.includes(g.id)} onChange={(e) => setGoals((gs) => (e.target.checked ? [...gs, g.id] : gs.filter((x) => x !== g.id)))} />
                {t(g.key)}
              </label>
            ))}
          </div>
          <h2 style={{ marginTop: 18 }}>{t("quiz.experience")}</h2>
          <div className="radio-row">
            {(["never", "dabbled", "comfortable"] as const).map((x) => (
              <label key={x}><input type="radio" name="exp" checked={experience === x} onChange={() => setExperience(x)} />{t(`exp.${x}`)}</label>
            ))}
          </div>
          <button className="btn" style={{ marginTop: 18 }} disabled={goals.length === 0} onClick={() => setQIndex(1)}>{t("quiz.start")}</button>
        </div>
      )}

      {stage === 1 && qIndex >= 1 && current && (
        <div>
          <div className="progress" style={{ marginBottom: 14 }}><i style={{ width: `${(questionNumber / bank.length) * 100}%` }} /></div>
          <h2>{current.prompt}</h2>
          {current.options.map((o, i) => (
            <button key={i} className={`quiz-option ${answers[current.id] === i ? "selected" : ""}`} onClick={() => setAnswers((a) => ({ ...a, [current.id]: i }))}>
              {o}
            </button>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button className="btn secondary" disabled={qIndex === 1} onClick={() => setQIndex((q) => q - 1)}>{t("quiz.back")}</button>
            <button className="btn" disabled={answers[current.id] === undefined} onClick={() => (isLastQuestion ? setStage(2) : setQIndex((q) => q + 1))}>
              {isLastQuestion ? t("quiz.toStage2") : t("quiz.next")}
            </button>
          </div>
          <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => finish(answers, 1)}>{t("quiz.skipStage2")}</button>
        </div>
      )}

      {stage === 2 && (
        <div>
          <h2>{t("quiz.deepPass")}</h2>
          {STAGE2_PUZZLES.map((p) => (
            <div key={p.id} style={{ marginBottom: 14 }}>
              <div>{p.prompt}</div>
              {p.lines && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "8px 0" }}>
                  {p.lines.map((l, i) => <code key={i} className="code" style={{ padding: "4px 10px" }}>{l}</code>)}
                </div>
              )}
              <input
                type="text"
                value={puzzleAnswers[p.id] ?? ""}
                onChange={(e) => setPuzzleAnswers((a) => ({ ...a, [p.id]: e.target.value }))}
                placeholder={t("quiz.puzzleAnswer")}
                aria-label={p.prompt}
              />
            </div>
          ))}
          {bank.slice(0, 3).map((q) => (
            <div key={q.id} style={{ marginBottom: 12 }}>
              <div>{q.prompt}</div>
              {q.options.map((o, i) => (
                <button key={i} className={`quiz-option ${answers[q.id] === i ? "selected" : ""}`} onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}>{o}</button>
              ))}
            </div>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button className="btn secondary" onClick={() => setStage(1)}>{t("quiz.back")}</button>
            <button className="btn" onClick={() => finish(answers, 2)}>{t("quiz.finish")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
type ToastFn = (t: string, b?: string) => void;
