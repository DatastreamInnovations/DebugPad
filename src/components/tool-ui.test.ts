// @vitest-environment jsdom

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { LiveAnnouncer } from "./LiveAnnouncer";
import {
  CopyButton,
  SegmentedControl,
  ToolNotice,
  ToolStatus,
  ToolTextarea,
} from "./tool-ui";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  act(() => {
    root = createRoot(container);
  });
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  vi.restoreAllMocks();
});

function render(element: ReactElement) {
  act(() => {
    root.render(element);
  });
}

function mockClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
}

// ---------------------------------------------------------------------------
// ToolStatus / ToolNotice
// ---------------------------------------------------------------------------

describe("ToolStatus", () => {
  it("mounts an empty live region before there is a message", () => {
    render(createElement(ToolStatus, { id: "s" }));
    const region = container.querySelector("#s");
    expect(region?.getAttribute("role")).toBe("status");
    expect(region?.textContent).toBe("");
  });

  it("keeps the same region element when the message changes", () => {
    render(createElement(ToolStatus, { id: "s" }));
    const region = container.querySelector("#s");
    render(createElement(ToolStatus, { id: "s", variant: "error" }, "Invalid JSON"));
    expect(container.querySelector("#s")).toBe(region);
    expect(region?.textContent).toBe("Invalid JSON");
  });

  it("replaces the message node when announceKey changes", () => {
    render(createElement(ToolStatus, { id: "s", announceKey: 1 }, "Same error"));
    const first = container.querySelector("#s")?.firstElementChild;
    render(createElement(ToolStatus, { id: "s", announceKey: 2 }, "Same error"));
    const second = container.querySelector("#s")?.firstElementChild;
    expect(second?.textContent).toBe("Same error");
    expect(second).not.toBe(first);
  });

  it("never uses role=alert", () => {
    render(createElement(ToolStatus, { variant: "error" }, "Broken"));
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });
});

describe("ToolNotice", () => {
  it("is static content, not a live region", () => {
    // `children` is required by the props type, and createElement's typing
    // only accepts it there when it is declared required.
    // eslint-disable-next-line react/no-children-prop
    render(createElement(ToolNotice, { variant: "warning", children: "Heads up" }));
    expect(container.textContent).toBe("Heads up");
    expect(container.querySelector("[role]")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// ToolTextarea
// ---------------------------------------------------------------------------

describe("ToolTextarea", () => {
  it("associates the visible label with the field", () => {
    render(createElement(ToolTextarea, { label: "JSON Input", id: "in" }));
    const label = container.querySelector("label");
    expect(label?.textContent).toBe("JSON Input");
    expect(label?.getAttribute("for")).toBe("in");
    expect(container.querySelector("textarea")?.id).toBe("in");
  });

  it("generates an id when none is given", () => {
    render(createElement(ToolTextarea, { label: "Output" }));
    const id = container.querySelector("textarea")?.id;
    expect(id).toBeTruthy();
    expect(container.querySelector("label")?.getAttribute("for")).toBe(id);
  });

  it("links the field to its error text", () => {
    render(
      createElement(ToolTextarea, { label: "In", invalid: true, describedBy: "status" }),
    );
    const field = container.querySelector("textarea");
    expect(field?.getAttribute("aria-invalid")).toBe("true");
    expect(field?.getAttribute("aria-describedby")).toBe("status");
  });

  it("omits aria-invalid when the field is valid", () => {
    render(createElement(ToolTextarea, { label: "In", describedBy: "status" }));
    expect(container.querySelector("textarea")?.hasAttribute("aria-invalid")).toBe(false);
  });

  it("turns off text assistance for code", () => {
    render(createElement(ToolTextarea, { label: "In" }));
    const field = container.querySelector("textarea");
    expect(field?.getAttribute("spellcheck")).toBe("false");
    expect(field?.getAttribute("autocapitalize")).toBe("off");
    expect(field?.getAttribute("autocorrect")).toBe("off");
  });
});

// ---------------------------------------------------------------------------
// CopyButton
// ---------------------------------------------------------------------------

describe("CopyButton", () => {
  function renderWithAnnouncer(element: ReactElement) {
    render(createElement("div", null, element, createElement(LiveAnnouncer)));
  }

  const announcement = () =>
    container.querySelector("[data-live-announcer]")?.textContent ?? "";

  it("uses the label as its accessible name and shows 'Copy'", () => {
    renderWithAnnouncer(
      createElement(CopyButton, { label: "Copy output", getText: () => "x" }),
    );
    const button = container.querySelector("button");
    expect(button?.getAttribute("aria-label")).toBe("Copy output");
    expect(button?.textContent).toBe("Copy");
  });

  it("copies the current text, shows and announces success", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    const onClick = vi.fn();
    renderWithAnnouncer(
      createElement(CopyButton, { label: "Copy output", getText: () => "payload", onClick }),
    );

    await act(async () => {
      container.querySelector("button")?.click();
    });

    expect(onClick).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith("payload");
    expect(container.querySelector("button")?.textContent).toBe("Copied!");
    expect(announcement()).toBe("Copied to clipboard");
  });

  it("shows and announces a failure instead of hiding it", async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    renderWithAnnouncer(
      createElement(CopyButton, { label: "Copy output", getText: () => "payload" }),
    );

    await act(async () => {
      container.querySelector("button")?.click();
    });

    expect(container.querySelector("button")?.textContent).toBe("Copy failed");
    expect(announcement()).toContain("Copy failed");
  });
});

// ---------------------------------------------------------------------------
// SegmentedControl
// ---------------------------------------------------------------------------

describe("SegmentedControl", () => {
  const options = [
    { value: "json", label: "JSON" },
    { value: "xml", label: "XML" },
  ] as const;

  it("names the group and marks the selected option", () => {
    render(
      createElement(SegmentedControl, {
        legend: "Mode",
        value: "json",
        onChange: () => {},
        options,
      }),
    );
    expect(container.querySelector("fieldset > legend")?.textContent).toBe("Mode");
    const pressed = [...container.querySelectorAll("button")].map((b) =>
      b.getAttribute("aria-pressed"),
    );
    expect(pressed).toEqual(["true", "false"]);
    // The fieldset names the group; a second, unnamed group adds only noise.
    expect(container.querySelector('[role="group"]')).toBeNull();
  });

  it("reports the option the user picks", () => {
    const onChange = vi.fn();
    render(
      createElement(SegmentedControl, { legend: "Mode", value: "json", onChange, options }),
    );
    act(() => {
      container.querySelectorAll("button")[1].click();
    });
    expect(onChange).toHaveBeenCalledWith("xml");
  });
});
