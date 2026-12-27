// SPDX-License-Identifier: MIT
import React from "react";

export interface Toast { id: string; title: string; body?: string; }

export function ToastStack({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <div className="t">{t.title}</div>
          {t.body && <div className="small">{t.body}</div>}
        </div>
      ))}
    </div>
  );
}
