// @vitest-environment jsdom

import { describe, it, expect, beforeEach } from "vitest";
import { takeHandoff, writeHandoff } from "./handoff";

beforeEach(() => sessionStorage.clear());

describe("handoff", () => {
  it("delivers text to the addressed tool exactly once", () => {
    expect(writeHandoff({ tool: "jwt", kind: "jwt", text: "a.b.c" })).toBe(true);
    expect(takeHandoff("jwt")).toEqual({ tool: "jwt", kind: "jwt", text: "a.b.c" });
    expect(takeHandoff("jwt")).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it("leaves a handoff for another tool untouched", () => {
    writeHandoff({ tool: "json", kind: "json", text: "{}" });
    expect(takeHandoff("jwt")).toBeNull();
    expect(takeHandoff("json")?.text).toBe("{}");
  });

  it("ignores malformed stored data", () => {
    sessionStorage.setItem("debugpad:handoff", "not json");
    expect(takeHandoff("json")).toBeNull();
    sessionStorage.setItem("debugpad:handoff", JSON.stringify({ tool: "json" }));
    expect(takeHandoff("json")).toBeNull();
  });
});
