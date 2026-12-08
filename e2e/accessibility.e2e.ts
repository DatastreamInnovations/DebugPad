import { expect, test, type Page } from "@playwright/test";

const axeSource = require.resolve("axe-core/axe.min.js");

/** One page per template, plus every tool. */
const PAGES = [
  "/",
  "/tools",
  "/tools/base64",
  "/tools/jwt",
  "/tools/totp",
  "/tools/data-inspector",
  "/tools/json",
  "/tools/json/how-it-works",
  "/how-it-works",
  "/about",
  "/contact",
  "/privacy",
  "/impressum",
];

const TOOL_PAGES = PAGES.filter((path) => /^\/tools\/[^/]+$/.test(path));

type AxeViolation = { id: string; help: string; nodes: { target: string[] }[] };

/** Run axe-core for WCAG 2.2 A and AA and return readable failures. */
async function axeViolations(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: axeSource });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (...args: unknown[]) => Promise<{ violations: unknown[] }> } }).axe;
    const result = await axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return result.violations;
  });
  return (violations as AxeViolation[]).map(
    (v) => `${v.id}: ${v.help} -> ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
  );
}

/** Put a tool into a state with results, so result controls are checked too. */
async function loadSample(page: Page) {
  const sample = page.getByRole("button", { name: /^(Sample|Generate)$/ });
  if (await sample.count()) await sample.first().click();
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const path of PAGES) {
      test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(path);
        if (TOOL_PAGES.includes(path)) await loadSample(page);
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  });
}

for (const path of PAGES) {
  test(`${path} reflows at 320px without horizontal scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    if (TOOL_PAGES.includes(path)) await loadSample(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("the skip link is the first tab stop and moves focus to main", async ({ page }) => {
  await page.goto("/tools/json");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

for (const path of TOOL_PAGES) {
  test(`${path} gives every button a distinct accessible name`, async ({ page }) => {
    await page.goto(path);
    await loadSample(page);
    const names = await page
      .locator("main button")
      .evaluateAll((buttons) =>
        buttons.map((b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").trim()),
      );
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });
}

test("every focused control shows an outline", async ({ page }) => {
  await page.goto("/tools/totp");
  await loadSample(page);
  const missing = await page.evaluate(() => {
    const controls = [...document.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, textarea")];
    return controls
      .filter((el) => {
        el.focus({ focusVisible: true } as FocusOptions);
        const style = getComputedStyle(el);
        return style.outlineStyle === "none" || parseFloat(style.outlineWidth) < 2;
      })
      .map((el) => `${el.tagName} ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}`);
  });
  expect(missing).toEqual([]);
});

test.describe("forced colours", () => {
  test.use({ forcedColors: "active" });

  test("focus and the selected option stay visible", async ({ page }) => {
    await page.goto("/tools/totp");
    const secret = page.getByLabel("Secret", { exact: true });
    await secret.focus();
    expect(await secret.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");

    const selected = page.locator('main button[aria-pressed="true"]').first();
    const unselected = page.locator('main button[aria-pressed="false"]').first();
    const background = (el: Element) => getComputedStyle(el).backgroundColor;
    expect(await selected.evaluate(background)).not.toBe(await unselected.evaluate(background));
  });
});

test("a JSON error is tied to the input and the status region persists", async ({ page }) => {
  await page.goto("/tools/json");
  const status = page.locator("#json-status");
  await expect(status).toHaveAttribute("role", "status");
  await expect(status).toBeEmpty();

  const input = page.getByLabel("JSON Input");
  await input.fill('{"a":1,}');
  await page.getByRole("button", { name: "Validate" }).click();

  await expect(status).toContainText("Invalid JSON");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAttribute("aria-describedby", "json-status");
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);
});
