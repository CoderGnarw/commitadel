// SPDX-License-Identifier: MIT
// Chapter checkpoint (§7.2): scored challenge = debug task + exercise + 5 items.
// Passing completes the chapter and awards XP; failing offers review links.
import React, { useRef, useState } from "react";
import { useStore } from "../stores/store.js";
import { useI18n } from "../stores/i18n.js";
import { CodeEditor } from "./CodeEditor.js";
import { XP } from "@commitadel/gamification";

export interface Checkpoint {
  id: string;
  track: string;
  module: string;
  estMinutes?: number;
  items: { id: string; kind: string; prompt: string; options?: string[]; answer?: number | string; conceptTag?: string; explanation?: string }[];
  debug: { language: string; starter: string; solution: string; brokenOutput?: string; hints: { tier1: string; tier2: string; tier3: string } };
}

export function CheckpointModal({ checkpoint, onClose, toast }: { checkpoint: Checkpoint; onClose: () => void; toast: (t: string, b?: string) => void }) {
  const store = useStore();
  const { t } = useI18n();
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [score, setScore] = useState<number | null>(null);
  const [code, setCode] = useState(checkpoint.debug.starter);
  const [hintTier, setHintTier] = useState(0);
  const [debugFixed, setDebugFixed] = useState(false);
  const rewarded = useRef(false);

  const pass = score !== null && score >= Math.ceil(checkpoint.items.length * 0.8) && debugFixed;

  function submit() {
    let s = 0;
    for (const q of checkpoint.items) {
      if (q.kind === "mc" && answers[q.id] === q.answer) s++;
      else if (q.kind === "predict" && String(answers[q.id] ?? "").trim().toLowerCase() === String(q.answer ?? "").trim().toLowerCase()) s++;
      else if (q.kind === "teachback" && String(answers[q.id] ?? "").trim().length > 10) s++;
    }
    setScore(s);
    const passed = s >= Math.ceil(checkpoint.items.length * 0.8) && debugFixed;
    if (passed && !rewarded.current) {
      rewarded.current = true;
      store.addXp(XP.chapterCheckpoint, "chapterCheckpoint", checkpoint.id);
      toast(t("checkpoint.passed"), `+${XP.chapterCheckpoint} XP`);
    } else if (!passed) {
      toast(t("checkpoint.review"), t("checkpoint.reviewHint"));
    }
  }

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={t("checkpoint.title")}>
      <div className="card" style={{ width: "min(760px, 94vw)", maxHeight: "86vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginTop: 0 }}>{t("checkpoint.title")}</h2>
        <p className="small">{checkpoint.id} · {checkpoint.estMinutes ?? 20} min</p>

        <h3>{t("checkpoint.debug")}</h3>
        <p className="small">{checkpoint.debug.brokenOutput}</p>
        <CodeEditor language={checkpoint.debug.language} value={code} onChange={setCode} onRun={() => {}} />
        <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
          <button className="btn sm" onClick={() => setDebugFixed(true)}>{debugFixed ? "✓ " : ""}{t("checkpoint.fixed")}</button>
          <button className="btn secondary sm" onClick={() => setHintTier((h) => (h === 3 ? 0 : ((h + 1) as 1 | 2 | 3)))}>{t("lesson.hints")}</button>
          {hintTier > 0 && <span className="small">{checkpoint.debug.hints[`tier${hintTier}` as "tier1" | "tier2" | "tier3"]}</span>}
        </div>

        <h3 style={{ marginTop: 18 }}>{t("checkpoint.items")}</h3>
        {checkpoint.items.map((q) => (
          <div key={q.id} style={{ marginBottom: 12 }}>
            <div>{q.prompt}</div>
            {q.options && q.options.map((o, i) => (
              <button key={i} className={`quiz-option ${answers[q.id] === i ? "selected" : ""}`} onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}>{o}</button>
            ))}
            {q.kind === "predict" && <input type="text" style={{ marginTop: 6 }} value={String(answers[q.id] ?? "")} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))} aria-label={q.prompt} />}
            {q.kind === "teachback" && <textarea rows={2} style={{ width: "100%", marginTop: 6 }} value={String(answers[q.id] ?? "")} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))} aria-label={q.prompt} />}
          </div>
        ))}

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button className="btn" onClick={submit} disabled={Object.keys(answers).length < checkpoint.items.length}>{t("checkpoint.submit")}</button>
          <button className="btn ghost" onClick={onClose}>{t("dismiss")}</button>
        </div>
        {score !== null && (
          <p role="status" style={{ marginTop: 12 }}>
            {score}/{checkpoint.items.length} · {pass ? t("checkpoint.chapterComplete") : t("checkpoint.reviewHint")}
          </p>
        )}
      </div>
    </div>
  );
}
