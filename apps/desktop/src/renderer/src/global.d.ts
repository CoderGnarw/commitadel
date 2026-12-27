// SPDX-License-Identifier: MIT
export {};
declare global {
  interface Window {
    commitadel?: {
      content: { load: () => Promise<unknown> };
      store: Record<string, (...args: unknown[]) => Promise<unknown>>;
      fs: Record<string, (...args: unknown[]) => Promise<unknown>>;
      updater: { checkNow: () => Promise<unknown> };
      packs: { download: (packId: string, url: string, sha256: string) => Promise<unknown> };
      ai: { ask: (p: unknown) => Promise<unknown>; review: (p: unknown) => Promise<unknown> };
      shell: { openExternal: (url: string) => Promise<unknown> };
      onUpdateAvailable: (cb: (info: { version: string; url: string }) => void) => { remove: () => void };
    };
  }
}
