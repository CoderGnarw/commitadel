// SPDX-License-Identifier: MIT
// Lesson runtime (§7.1): sequential steps, boxes, outline, micro-check,
// teach-back, debug, exercises with Monaco + sandbox, hint ladders, XP.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { CodeEditor } from "./CodeEditor.js";
import { runJs, runPython } from "../lib/sandbox.js";
import { matchError } from "../lib/errors.js";
import { XP } from "@commitadel/gamification";
import { buildSimpleLesson } from "../../../shared/content-loader.js";
import type { Lesson } from "shared/types.js";

export function LessonView({ lesson, onComplete, toast }: { lesson: Lesson; onComplete: () => void; toast: (t: string, b?: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  // §5.5: render the authored simple variant when the setting is on. Never
  // machine-simplify silently.
  const effective = store.settings.simpleLanguage ? (buildSimpleLesson(lesson) ?? lesson) : lesson;
  const steps = effective.steps;
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [teachBack, setTeachBack] = useState("");
  const [teachBackDone, setTeachBackDone] = useState(false);
  const [prediction, setPrediction] = useState("");
  const [predictionDone, setPredictionDone] = useState(false);
  const [mcAnswers, setMcAnswers] = useState<Record<string, number | string>>({});
  const [mcScore, setMcScore] = useState<number | null>(null);
  const [consoleOut, setConsoleOut] = useState<{ text: string; kind: "out" | "err" }[]>([]);
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [exerciseCode, setExerciseCode] = useState(() => steps[0]?.exercise?.starter ?? "");
  const [testsPassing, setTestsPassing] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [stuck, setStuck] = useState("");
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rewardedExercises = useRef(new Set<string>());

  const step = steps[stepIndex];

  // Reset exercise-local state when changing lessons or steps. In particular,
  // never run a previous exercise's starter/code in a new step.
  useEffect(() => {
    setExerciseCode(steps[stepIndex]?.exercise?.starter ?? "");
    setConsoleOut([]);
    setTestsPassing(false);
    setAttempts(0);
    setHintTier(0);
    setPredictionDone(false);
    setTeachBackDone(false);
    // The lesson id covers a new lesson with the same step index.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, lesson.meta.id]);
  const isLast = stepIndex === steps.length - 1;

  // Step completion rules (§7.1, §7.4): teach-back gates, debug gates, prediction gates.
  const stepComplete = (idx: number): boolean => {
    const s = steps[idx];
    if (!s) return true;
    if (s.kind === "teachback") return teachBackDone;
    if (s.kind === "experiment") return predictionDone;
    return true;
  };

  const advance = () => {
    if (!stepComplete(stepIndex)) {
      toast(t("lesson.stepLocked"), t("lesson.stepLockedHint"));
      return;
    }
    setDone((current) => ({ ...current, [stepIndex]: true }));
    if (isLast) { finishLesson(); return; }
    setStepIndex((i) => i + 1);
  };

  async function finishLesson() {
    await store.completeLesson(lesson.meta.id, XP.lessonComplete);
    await store.scheduleReviews(lesson.meta.reviewTags ?? []);
    toast(t("lesson.completed", { title: lesson.meta.title }), `+${XP.lessonComplete} XP`);
    onComplete();
  }

  async function runExercise() {
    if (!step?.exercise) return;
    const ex = step.exercise;
    setConsoleOut([]);
    setTestsPassing(false);
    let out: { text: string; kind: "out" | "err" }[] = [];
    let passed = false;
    const tests = ex.tests ?? [];
    if (ex.language === "python") {
      const res = await runPython(exerciseCode, tests);
      out = res.log;
      passed = res.passed;
      setTestsPassing(passed);
      if (!passed && res.error && res.error !== "pyodide-missing") {
        const m = matchError(res.error, "python");
        if (m) toast(t("error.card"), m);
      }
    } else {
      const res = await runJs(exerciseCode, tests);
      out = res.log;
      passed = res.passed;
      setTestsPassing(passed);
      if (!passed && res.error) {
        const m = matchError(res.error, "javascript");
        if (m) toast(t("error.card"), m);
      }
    }
    setConsoleOut(out);
    if (passed && !rewardedExercises.current.has(ex.id)) {
      rewardedExercises.current.add(ex.id);
      const firstTry = attempts === 0;
      await store.addXp(firstTry ? XP.exerciseFirstTry : XP.exerciseLater, firstTry ? "exerciseFirstTry" : "exerciseLater", ex.id);
      toast(t("exercise.passed"), `+${firstTry ? XP.exerciseFirstTry : XP.exerciseLater} XP`);
    }
    setAttempts((a) => a + 1);
  }

  function runCode() { runExercise(); }

  return (
    <div className="lesson-layout">
      <nav className="outline card" aria-label={t("lesson.outline")}>
        <strong className="small">{effective.meta.title}</strong>
        <div style={{ marginTop: 8 }}>
          {steps.map((s: { heading?: string }, i: number) => (
            <button key={i} className={i === stepIndex ? "active" : ""} onClick={() => setStepIndex(i)} aria-current={i === stepIndex ? "step" : undefined}>
              {done[i] ? "✓ " : ""}{s.heading ?? `${t("lesson.step")} ${i + 1}`}
            </button>
          ))}
        </div>
      </nav>

      <div ref={scrollRef}>
        {step && (
          <article className="card step" aria-labelledby="step-title">
            <span className="step-kind">{t(`step.${step.kind}`)}</span>
            <h2 id="step-title">{step.heading}</h2>
            <div dangerouslySetInnerHTML={{ __html: renderMarkdown(step.body) }} />
            {step.code && (
              <div className="code">
                <pre><code>{step.code.source}</code></pre>
              </div>
            )}

            {step.kind === "experiment" && (
              <div className="box what-breaks-if">
                <h3>{t("lesson.predictFirst")}</h3>
                <input
                  type="text"
                  value={prediction}
                  onChange={(e) => setPrediction(e.target.value)}
                  placeholder={t("lesson.yourGuess")}
                  aria-label={t("lesson.yourGuess")}
                />
                <button className="btn secondary sm" style={{ marginTop: 8 }} disabled={!prediction.trim()} onClick={() => setPredictionDone(true)}>
                  {predictionDone ? "✓ " : ""}{t("lesson.lockPrediction")}
                </button>
              </div>
            )}

            {step.kind === "teachback" && (
              <div className="box why">
                <h3>{t("lesson.teachBack")}</h3>
                <textarea
                  value={teachBack}
                  onChange={(e) => setTeachBack(e.target.value)}
                  rows={3}
                  style={{ width: "100%" }}
                  placeholder={t("lesson.teachBackPlaceholder")}
                  aria-label={t("lesson.teachBack")}
                />
                <button className="btn sm" style={{ marginTop: 8 }} disabled={teachBack.trim().length < 10} onClick={() => { setTeachBackDone(true); store.addXp(XP.teachBack, "teachBack", lesson.meta.id); }}>
                  {t("lesson.submitTeachBack")}
                </button>
                {teachBackDone && <p className="small" style={{ marginTop: 8 }}>{t("lesson.teachBackModel")}</p>}
              </div>
            )}

            {step.exercise && (
              <div style={{ marginTop: 14 }}>
                <CodeEditor
                  language={step.exercise.language}
                  value={exerciseCode || step.exercise.starter}
                  onChange={setExerciseCode}
                  onRun={runCode}
                />
                <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                  <button className="btn" onClick={runCode}><span className="kbd">Ctrl+Enter</span> {t("lesson.run")}</button>
                  <button className="btn secondary sm" onClick={() => setHintTier((h) => (h === 3 ? 0 : ((h + 1) as 1 | 2 | 3)))}>
                    {t("lesson.hints")} {hintTier > 0 ? `(${hintTier}/3)` : ""}
                  </button>
                  {hintTier > 0 && step.exercise.hints && (
                    <div className="box try-it" style={{ flex: 1, margin: 0 }}>
                      <strong>{t(`hint.tier${hintTier}`)}</strong>
                      <div>{hintTier === 1 ? step.exercise.hints.tier1 : hintTier === 2 ? step.exercise.hints.tier2 : step.exercise.hints.tier3}</div>
                    </div>
                  )}
                </div>
                {consoleOut.length > 0 && (
                  <div className="console" style={{ marginTop: 10 }} aria-live="polite">
                    {consoleOut.map((l, i) => <div key={i} className={l.kind === "err" ? "err" : "ok"}>{l.text}</div>)}
                  </div>
                )}
                {step.kind === "project" && !solutionUnlocked && (
                  <div className="box common-mistake" style={{ marginTop: 10 }}>
                    <h3>{t("project.locked")}</h3>
                    <p className="small">{t("project.honestyGate")}</p>
                    <label className="small">
                      <input type="checkbox" onChange={(e) => { if (e.target.checked) setStuck("attempted"); }} /> {t("project.iAttempted")}
                    </label>
                    <input
                      type="text"
                      value={stuck}
                      onChange={(e) => setStuck(e.target.value)}
                      placeholder={t("project.whereStuck")}
                      style={{ width: "100%", marginTop: 8 }}
                      aria-label={t("project.whereStuck")}
                    />
                    <button
                      className="btn sm"
                      style={{ marginTop: 8 }}
                      disabled={stuck === "attempted" || stuck.trim().length < 3}
                      onClick={() => setSolutionUnlocked(true)}
                    >
                      {t("project.unlockSolution")}
                    </button>
                    {solutionUnlocked && step.exercise.solution && <pre className="code" style={{ marginTop: 10 }}><code>{step.exercise.solution}</code></pre>}
                  </div>
                )}
              </div>
            )}
          </article>
        )}

        {/* Boxes woven through the lesson */}
        {effective.boxes.map((b: { kind: string; title: string; body: string }, i: number) => (
          <div key={i} className={`box ${b.kind}`}>
            <h3>{boxTitle(b.kind, t)}</h3>
            <div dangerouslySetInnerHTML={{ __html: renderMarkdown(b.body) }} />
          </div>
        ))}

        {/* Recap + micro-check */}
        {effective.recap.length > 0 && (
          <div className="card">
            <h2>{t("lesson.recap")}</h2>
            <ul>{effective.recap.map((r: string, i: number) => <li key={i} dangerouslySetInnerHTML={{ __html: renderMarkdown(r) }} />)}</ul>
          </div>
        )}
        {effective.microCheck.length > 0 && (
          <div className="card">
            <h2>{t("lesson.microCheck")}</h2>
            {effective.microCheck.map((q: { id: string; kind: string; prompt: string; options?: string[]; answer?: number | string }) => (
              <div key={q.id} style={{ marginBottom: 12 }}>
                <div>{q.prompt}</div>
                {q.kind === "mc" && q.options && (
                  <div>
                    {q.options.map((o: string, i: number) => (
                      <button key={i} className={`quiz-option ${mcAnswers[q.id] === i ? "selected" : ""}`} onClick={() => setMcAnswers((a) => ({ ...a, [q.id]: i }))}>
                        {o}
                      </button>
                    ))}
                  </div>
                )}
                {q.kind === "predict" && (
                  <input type="text" value={String(mcAnswers[q.id] ?? "")} onChange={(e) => setMcAnswers((a) => ({ ...a, [q.id]: e.target.value }))} aria-label={q.prompt} style={{ marginTop: 8 }} />
                )}
                {q.kind === "teachback" && (
                  <textarea rows={2} style={{ width: "100%", marginTop: 8 }} value={String(mcAnswers[q.id] ?? "")} onChange={(e) => setMcAnswers((a) => ({ ...a, [q.id]: e.target.value }))} aria-label={q.prompt} />
                )}
              </div>
            ))}
            <button
              className="btn"
              disabled={Object.keys(mcAnswers).length < effective.microCheck.length}
              onClick={() => {
                let score = 0;
                for (const q of effective.microCheck) {
                  if (q.kind === "mc" && mcAnswers[q.id] === q.answer) score++;
                  else if (q.kind === "predict" && String(mcAnswers[q.id] ?? "").trim().toLowerCase() === String(q.answer ?? "").trim().toLowerCase()) score++;
                  else if (q.kind === "teachback" && String(mcAnswers[q.id] ?? "").trim().length > 10) score++;
                }
                setMcScore(score);
                if (score === effective.microCheck.length) store.addXp(XP.microCheckPerfect, "microCheckPerfect", lesson.meta.id);
              }}
            >
              {t("lesson.checkAnswers")}
            </button>
            {mcScore !== null && (
              <p role="status" style={{ marginTop: 10 }}>
                {mcScore}/{effective.microCheck.length} {mcScore === effective.microCheck.length ? `✓ +${XP.microCheckPerfect} XP` : t("lesson.tryAgain")}
              </p>
            )}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button className="btn secondary" disabled={stepIndex === 0} onClick={() => setStepIndex((i) => Math.max(0, i - 1))}>{t("lesson.back")}</button>
          <button className="btn" onClick={advance}>{isLast ? t("lesson.finish") : t("lesson.next")}</button>
        </div>
      </div>
    </div>
  );
}

function boxTitle(kind: string, t: (k: string) => string): string {
  const map: Record<string, string> = { why: "box.why", "what-breaks-if": "box.whatBreaks", "common-mistake": "box.commonMistake", "deep-dive": "box.deepDive", "try-it": "box.tryIt" };
  return t(map[kind] ?? kind);
}

/** Tiny markdown renderer: headings, bold, code, lists, quotes. Safe enough for our own content. */
export function renderMarkdown(src: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let html = esc(src);
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/^\- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/\n{2,}/g, "<br/><br/>");
  return html;
}
