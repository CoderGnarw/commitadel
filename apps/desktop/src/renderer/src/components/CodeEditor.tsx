// SPDX-License-Identifier: MIT
// Monaco editor wrapper (H12) with Ctrl+Enter run and theme selection.
// Loads Monaco lazily and registers only the languages Commitadel teaches, to
// keep the bundle small (installer budget, §4.6).
import React, { useEffect, useRef } from "react";

type MonacoApi = typeof import("monaco-editor/esm/vs/editor/editor.api");
let monacoPromise: Promise<MonacoApi> | null = null;

function loadMonaco(): Promise<MonacoApi> {
  if (!monacoPromise) {
    monacoPromise = (async () => {
      const api = await import("monaco-editor/esm/vs/editor/editor.api");
      // Language contributions (each is a small module; only these load).
      await Promise.all([
        import("monaco-editor/esm/vs/basic-languages/python/python.contribution"),
        import("monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution"),
        import("monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution"),
        import("monaco-editor/esm/vs/basic-languages/java/java.contribution"),
        import("monaco-editor/esm/vs/basic-languages/csharp/csharp.contribution"),
        import("monaco-editor/esm/vs/language/json/monaco.contribution"),
        import("monaco-editor/esm/vs/basic-languages/markdown/markdown.contribution"),
        import("monaco-editor/esm/vs/basic-languages/yaml/yaml.contribution"),
        import("monaco-editor/esm/vs/basic-languages/shell/shell.contribution"),
      ]);
      // Editor workers (one per language family) — kept minimal.
      api.editor.createWebWorker({ label: "editorWorker", moduleId: "monaco-editor/esm/vs/editor/editor.worker" });
      return api;
    })();
  }
  return monacoPromise;
}

export function CodeEditor({ language, value, onChange, onRun }: { language: string; value: string; onChange: (v: string) => void; onRun: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const editorRef = useRef<{ getValue: () => string; setValue: (v: string) => void; dispose: () => void } | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;

  useEffect(() => {
    let disposed = false;
    loadMonaco().then((monaco) => {
      if (disposed || !ref.current) return;
      monaco.editor.defineTheme("commitadel-dark", {
        base: "vs-dark", inherit: true, rules: [],
        colors: { "editor.background": "#1e1e1e", "editor.foreground": "#d7e0ee", "editor.lineHighlightBackground": "#262b38" },
      });
      monaco.editor.defineTheme("commitadel-light", {
        base: "vs", inherit: true, rules: [],
        colors: { "editor.background": "#ffffff", "editor.foreground": "#141821" },
      });
      const ed = monaco.editor.create(ref.current, {
        value,
        language: language === "text" || language === "gdscript" ? "plaintext" : language,
        theme: "commitadel-dark",
        fontSize: 14,
        minimap: { enabled: false },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        tabSize: 4,
        accessibilitySupport: "on",
      });
      ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRunRef.current());
      ed.onDidChangeModelContent(() => onChangeRef.current(ed.getValue()));
      editorRef.current = ed;
    });
    return () => { disposed = true; editorRef.current?.dispose(); editorRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ed = editorRef.current;
    if (ed && ed.getValue() !== value) ed.setValue(value);
  }, [value]);

  return <div className="editor-wrap" ref={ref} style={{ height: 220 }} role="group" aria-label="Code editor" />;
}
