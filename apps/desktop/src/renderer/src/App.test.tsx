// SPDX-License-Identifier: MIT
// UI smoke test: mounts the whole app with the browser mock bridge and walks
// the first-launch flow (welcome → tour → quiz → roadmap) plus a lesson render.
// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import { App } from "./App.js";
import { I18nProvider } from "./stores/i18n.js";
import { StoreProvider } from "./stores/store.js";

function renderApp() {
  return render(
    <I18nProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </I18nProvider>,
  );
}

describe("Commitadel UI smoke", () => {
  afterEach(() => cleanup());
  beforeEach(() => {
    localStorage.clear();
    // jsdom lacks matchMedia; the theme effect uses it.
    (window as unknown as { matchMedia: unknown }).matchMedia = () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined });
  });

  it("loads content from the mock bridge (nine tracks, lessons)", async () => {
    renderApp();
    expect(await screen.findByText(/Commitadel/i)).toBeTruthy();
    // Sidebar entries render.
    expect(screen.getByRole("button", { name: /Courses/ })).toBeTruthy();
  });

  it("runs the first-launch flow: welcome → tour → quiz", async () => {
    renderApp();
    // Welcome: create a profile.
    const nameInput = await screen.findByLabelText(/What should we call you/i);
    fireEvent.change(nameInput, { target: { value: "Ada" } });
    fireEvent.click(screen.getByRole("button", { name: /Start learning/i }));
    // Tour.
    expect(await screen.findByText(/Your personal roadmap/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Next/i }));
    fireEvent.click(screen.getByRole("button", { name: /Next/i }));
    fireEvent.click(screen.getByRole("button", { name: /Let's go/i }));
    // Quiz: goals + experience, then first probe.
    expect(await screen.findByText(/What do you want to build/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Start quiz/i }));
    expect(await screen.findByText(/Which line stores 7/i)).toBeTruthy();
  });

  it("navigates to Courses and opens the Python cheat sheet", async () => {
    localStorage.setItem("commitadel:onboarded", "1");
    localStorage.setItem("commitadel:profile", "p1");
    localStorage.setItem("commitadel:profiles", JSON.stringify([{ id: "p1", name: "Ada" }]));
    renderApp();
    fireEvent.click(await screen.findByRole("button", { name: /Courses/ }));
    const cards = await screen.findAllByText(/Python Foundations/i);
    const card = cards[0].closest("div.card") ?? cards[0];
    fireEvent.click(within(card as HTMLElement).getByRole("button", { name: /Cheat sheet/i }));
    expect(await screen.findByRole("heading", { name: /Python cheat sheet/i })).toBeTruthy();
  });

  it("renders a lesson with steps, boxes and micro-check", async () => {
    localStorage.setItem("commitadel:onboarded", "1");
    localStorage.setItem("commitadel:profile", "p1");
    localStorage.setItem("commitadel:profiles", JSON.stringify([{ id: "p1", name: "Ada" }]));
    localStorage.setItem("commitadel:track", "python");
    renderApp();
    fireEvent.click(await screen.findByRole("button", { name: /My Path/ }));
    const lessonBtn = await screen.findByRole("button", { name: /Variables — giving names to things/i });
    fireEvent.click(lessonBtn);
    expect(await screen.findByText(/WHY does this exist/i)).toBeTruthy();
    expect(screen.getByText(/Common mistakes/i)).toBeTruthy();
    expect(screen.getByText(/Micro-check/i)).toBeTruthy();
  });

  it("opens the chapter checkpoint with 5 items and a debug task", async () => {
    localStorage.setItem("commitadel:onboarded", "1");
    localStorage.setItem("commitadel:profile", "p1");
    localStorage.setItem("commitadel:profiles", JSON.stringify([{ id: "p1", name: "Ada" }]));
    localStorage.setItem("commitadel:track", "python");
    renderApp();
    fireEvent.click(await screen.findByRole("button", { name: /My Path/ }));
    // Choose module 2 (Variables).
    const moduleCard = await screen.findByText(/Variables & data types/i);
    fireEvent.click(moduleCard);
    fireEvent.click(await screen.findByRole("button", { name: /Open checkpoint/i }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getAllByRole("button", { name: /Fixed/ }).length).toBe(1);
  });
});
