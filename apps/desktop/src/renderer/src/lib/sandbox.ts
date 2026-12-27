// SPDX-License-Identifier: MIT
// sandbox-runner (§4.3, §7.5): JS in a Web Worker (no Node, no net, no fs),
// 10 s timeout, console captured, per-test ✓/✗ lines. Python via Pyodide WASM
// (bundled locally; first-run download fallback — §4.6, §12.1: no CDN calls).
export interface SandboxTest { name: string; code: string }
export interface SandboxResult {
  log: { text: string; kind: "out" | "err" }[];
  error?: string;
  passed: boolean;
  timedOut: boolean;
}

const JS_WORKER_SRC = `
self.onmessage = function (e) {
  const { code, tests } = e.data;
  const log = [];
  console.log = function (...args) { log.push({ text: args.map(String).join(" "), kind: "out" }); };
  console.error = function (...args) { log.push({ text: args.map(String).join(" "), kind: "err" }); };
  try {
    const fn = new Function(code + "\\n;return (typeof main === 'function') ? main : undefined;");
    const main = fn();
    if (typeof main === "function") main();
    let passed = true;
    for (const t of tests || []) {
      try {
        const r = new Function("sandbox", t.code)({ log });
        const ok = r !== false;
        log.push({ text: (ok ? "✓ " : "✗ ") + t.name, kind: ok ? "out" : "err" });
        if (!ok) passed = false;
      } catch (err) {
        log.push({ text: "✗ " + t.name + " — " + err.message, kind: "err" });
        passed = false;
      }
    }
    self.postMessage({ log, passed });
  } catch (err) {
    log.push({ text: err.name + ": " + err.message, kind: "err" });
    self.postMessage({ log, error: err.name + ": " + err.message, passed: false });
  }
};
`;

let worker: Worker | null = null;
function getWorker(): Worker {
  if (!worker) {
    const blob = new Blob([JS_WORKER_SRC], { type: "application/javascript" });
    worker = new Worker(URL.createObjectURL(blob));
  }
  return worker;
}

export function runJs(code: string, tests: SandboxTest[] = []): Promise<SandboxResult> {
  return new Promise((resolve) => {
    const w = getWorker();
    const timer = window.setTimeout(() => {
      worker?.terminate();
      worker = null;
      resolve({ log: [{ text: "⏱ Timed out after 10 seconds. Your code may be stuck in a loop.", kind: "err" }], passed: false, timedOut: true });
    }, 10_000);
    w.onmessage = (e) => {
      window.clearTimeout(timer);
      const data = e.data as { log: { text: string; kind: "out" | "err" }[]; error?: string; passed: boolean };
      resolve({ ...data, timedOut: false });
    };
    w.postMessage({ code, tests });
  });
}

type PyodideApi = {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: { set: (k: string, v: unknown) => void };
};
let pyodidePromise: Promise<PyodideApi | null> | null = null;

/**
 * Load the locally bundled Pyodide runtime (no CDN — §12.1). If the operator
 * chose the first-run-download variant, Settings installs it into ./pyodide/.
 */
async function loadPyodide(): Promise<PyodideApi | null> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      try {
        const w = window as unknown as { loadPyodide?: (opts: object) => Promise<PyodideApi> };
        if (typeof w.loadPyodide !== "function") return null;
        return await w.loadPyodide({ indexURL: "./pyodide/" });
      } catch {
        return null;
      }
    })();
  }
  return pyodidePromise;
}

/** Called by the pack-downloader after it verifies the Python component. */
export function registerPyodide(loader: (opts: object) => Promise<PyodideApi>): void {
  pyodidePromise = loader({ indexURL: "./pyodide/" });
}

export async function runPython(code: string, tests: SandboxTest[] = []): Promise<SandboxResult> {
  const py = await loadPyodide();
  if (!py) {
    return {
      log: [{ text: "Python runtime is not installed yet — open Settings → Learning components to install it (works offline afterwards).", kind: "err" }],
      error: "pyodide-missing",
      passed: false,
      timedOut: false,
    };
  }
  const log: { text: string; kind: "out" | "err" }[] = [];
  try {
    py.globals.set("print", (...args: unknown[]) => { log.push({ text: args.map(String).join(" "), kind: "out" }); });
    await py.runPythonAsync(code);
    let passed = true;
    for (const t of tests) {
      try {
        await py.runPythonAsync(t.code);
        log.push({ text: `✓ ${t.name}`, kind: "out" });
      } catch (e) {
        log.push({ text: `✗ ${t.name} — ${(e as Error).message.split("\n").pop() ?? ""}`, kind: "err" });
        passed = false;
      }
    }
    return { log, passed, timedOut: false };
  } catch (e) {
    const err = e as Error;
    return { log: [...log, { text: `${err.name}: ${err.message}`, kind: "err" }], error: `${err.name}: ${err.message}`, passed: false, timedOut: false };
  }
}
