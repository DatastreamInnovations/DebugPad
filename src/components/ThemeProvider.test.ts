// @vitest-environment jsdom

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createElement } from "react";
import { ThemeProvider } from "./ThemeProvider";
import { THEME_STORAGE_KEY } from "@/lib/theme";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  document.documentElement.classList.remove("dark");
  localStorage.clear();
  act(() => {
    root = createRoot(container);
    root.render(createElement(ThemeProvider, null));
  });
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
});

function fireStorage(newValue: string | null) {
  act(() => {
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: THEME_STORAGE_KEY,
        newValue,
        storageArea: localStorage,
      })
    );
  });
}

// ---------------------------------------------------------------------------
// handleStorage — applies correct theme class
// ---------------------------------------------------------------------------

describe("ThemeProvider — handleStorage", () => {
  it("adds dark class when newValue is 'dark'", () => {
    fireStorage("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("removes dark class when newValue is 'light'", () => {
    document.documentElement.classList.add("dark");
    fireStorage("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("removes dark class when newValue is null (key deleted)", () => {
    document.documentElement.classList.add("dark");
    fireStorage(null);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("removes dark class when newValue is an unrecognised value", () => {
    document.documentElement.classList.add("dark");
    fireStorage("invalid-value");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("ignores storage events for other keys", () => {
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "unrelated-key",
          newValue: "dark",
          storageArea: localStorage,
        })
      );
    });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("ignores storage events with null key (e.g. localStorage.clear())", () => {
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: null, newValue: null })
      );
    });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Listener lifecycle
// ---------------------------------------------------------------------------

describe("ThemeProvider — listener lifecycle", () => {
  it("removes storage listener on unmount", () => {
    act(() => {
      root.unmount();
    });
    // Dispatch after unmount — classList should remain unchanged
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: THEME_STORAGE_KEY,
          newValue: "dark",
          storageArea: localStorage,
        })
      );
    });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Initial state — reads from document.documentElement at mount time
// ---------------------------------------------------------------------------

describe("ThemeProvider — initial state", () => {
  it("initialises as light when html has no dark class", () => {
    // dark class was removed in beforeEach; provider mounts without it
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("initialises as dark when html already has dark class", () => {
    // Simulate FOUC script having already set the class before mount
    act(() => {
      root.unmount();
    });
    document.documentElement.classList.add("dark");
    act(() => {
      root = createRoot(container);
      root.render(createElement(ThemeProvider, null));
    });
    // Class should be preserved (provider reads it, does not clear it)
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
