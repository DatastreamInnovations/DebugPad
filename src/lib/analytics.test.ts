// @vitest-environment jsdom

import { describe, it, expect, vi, afterEach } from "vitest";

// `enabled` is a module-level constant baked in at import time from the env
// var. Each test that changes the flag must call vi.resetModules() and
// dynamically re-import so the constant is re-evaluated.
async function loadAnalytics(enabled: boolean) {
  vi.resetModules();
  if (enabled) {
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = "true";
  } else {
    delete process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
  }
  const mod = await import("@/lib/analytics");
  return mod.analytics;
}

afterEach(() => {
  delete process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (window as any).umami;
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Feature flag — disabled paths
// ---------------------------------------------------------------------------

describe("analytics.track — disabled", () => {
  it("no-ops when NEXT_PUBLIC_ANALYTICS_ENABLED is not set", async () => {
    const analytics = await loadAnalytics(false);
    const mockTrack = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = { track: mockTrack };
    analytics.track("json_format", { success: true });
    expect(mockTrack).not.toHaveBeenCalled();
  });

  it("no-ops when NEXT_PUBLIC_ANALYTICS_ENABLED is 'false'", async () => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = "false";
    const { analytics } = await import("@/lib/analytics");
    const mockTrack = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = { track: mockTrack };
    analytics.track("json_format", { success: true });
    expect(mockTrack).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Resilience — umami absent or broken (ad-blocker scenarios)
// ---------------------------------------------------------------------------

describe("analytics.track — umami not loaded", () => {
  it("does not throw when window.umami is undefined", async () => {
    const analytics = await loadAnalytics(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = undefined;
    expect(() => analytics.track("json_validate", { success: false })).not.toThrow();
  });

  it("does not throw when window.umami.track throws", async () => {
    const analytics = await loadAnalytics(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = {
      track: () => {
        throw new Error("blocked by extension");
      },
    };
    expect(() => analytics.track("json_format", { success: true })).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// SSR guard — typeof window === "undefined"
// ---------------------------------------------------------------------------

describe("analytics.track — SSR / no window", () => {
  it("does not throw when window is undefined", async () => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = "true";
    vi.stubGlobal("window", undefined);
    const { analytics } = await import("@/lib/analytics");
    expect(() => analytics.track("json_format")).not.toThrow();
    vi.unstubAllGlobals();
  });
});

// ---------------------------------------------------------------------------
// Happy path — correct forwarding to umami
// ---------------------------------------------------------------------------

describe("analytics.track — enabled", () => {
  it("calls window.umami.track with the exact event name and data", async () => {
    const analytics = await loadAnalytics(true);
    const mockTrack = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = { track: mockTrack };
    analytics.track("json_format", { success: true });
    expect(mockTrack).toHaveBeenCalledOnce();
    expect(mockTrack).toHaveBeenCalledWith("json_format", { success: true });
  });

  it("calls window.umami.track with no data argument when omitted", async () => {
    const analytics = await loadAnalytics(true);
    const mockTrack = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = { track: mockTrack };
    analytics.track("json_sample");
    expect(mockTrack).toHaveBeenCalledOnce();
    expect(mockTrack).toHaveBeenCalledWith("json_sample", undefined);
  });

  it("passes the exact data object without augmentation", async () => {
    const analytics = await loadAnalytics(true);
    const mockTrack = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = { track: mockTrack };
    // Simulates the highest-risk call site: JWT copy where section names a
    // decoded part, not user content.
    analytics.track("jwt_copy", { section: "payload" });
    expect(mockTrack).toHaveBeenCalledWith("jwt_copy", { section: "payload" });
    const [, receivedData] = mockTrack.mock.calls[0];
    expect(Object.keys(receivedData)).toEqual(["section"]);
  });

  it("supports numeric data values (match_count)", async () => {
    const analytics = await loadAnalytics(true);
    const mockTrack = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).umami = { track: mockTrack };
    analytics.track("inspector_query_run", {
      query_type: "jsonpath",
      success: true,
      match_count: 3,
    });
    expect(mockTrack).toHaveBeenCalledWith("inspector_query_run", {
      query_type: "jsonpath",
      success: true,
      match_count: 3,
    });
  });
});
