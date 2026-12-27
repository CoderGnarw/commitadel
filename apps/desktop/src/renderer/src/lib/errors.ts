// SPDX-License-Identifier: MIT
// Error-explanation DB (§10.4): fuzzy-match console errors to plain-English
// explanations. Ships in content/errors/*.json; contributors extend via PR.
import jsErrors from "content/errors/js.json";
import pyErrors from "content/errors/python.json";
import javaErrors from "content/errors/java.json";

interface ErrorEntry {
  signature: string;
  languages: string[];
  title: string;
  causes: string[];
  firstAid: string[];
  lesson?: string;
}

const DB: ErrorEntry[] = [...(jsErrors as ErrorEntry[]), ...(pyErrors as ErrorEntry[]), ...(javaErrors as ErrorEntry[])];

export function matchError(raw: string, language?: string): string | null {
  const text = raw.toLowerCase();
  for (const e of DB) {
    const sig = e.signature.toLowerCase();
    if (text.includes(sig) && (!language || e.languages.includes(language))) {
      return `${e.title}\nUsually: ${e.causes[0] ?? ""}\nTry: ${e.firstAid[0] ?? ""}`;
    }
  }
  return null;
}

export function allErrors(): ErrorEntry[] { return DB; }
