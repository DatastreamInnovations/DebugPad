import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getIndexablePaths, NOINDEX_PATHS } from "./routes";

const APP_DIR = path.resolve(__dirname, "../app");

/** Routes that have a page.tsx under src/app. */
function pageRoutes(dir = APP_DIR): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return pageRoutes(full);
    if (entry.name !== "page.tsx") return [];
    return ["/" + path.relative(APP_DIR, dir).split(path.sep).join("/")];
  });
}

describe("getIndexablePaths", () => {
  it("matches the pages that exist under src/app, minus noindex pages", () => {
    expect([...getIndexablePaths(), ...NOINDEX_PATHS].sort()).toEqual(
      pageRoutes().sort(),
    );
  });

  it("leaves noindex pages out", () => {
    for (const noindexPath of NOINDEX_PATHS) {
      expect(getIndexablePaths()).not.toContain(noindexPath);
    }
  });
});
