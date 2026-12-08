import { expect, test, type Page } from "@playwright/test";

const axeSource = require.resolve("axe-core/axe.min.js");

// The tests also run against the production build before a deploy, which
// includes the analytics script. Block every request that leaves the local
// server, so a test run never reports page views or depends on the network.
test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
});

const TOOLS = ["base64", "jwt", "totp", "data-inspector", "json"];

/** Every page of the site. The accessibility statement says so; keep it true. */
const PAGES = [
  "/",
  "/tools",
  ...TOOLS.map((slug) => `/tools/${slug}`),
  ...TOOLS.map((slug) => `/tools/${slug}/how-it-works`),
  "/how-it-works",
  "/about",
  "/accessibility",
  "/contact",
  "/privacy",
  "/terms",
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

for (const path of PAGES) {
  test(`${path}: the skip link is the first tab stop and moves focus to main`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });
}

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

/** Controls that show no focus outline, on themselves or (card links) on ::after. */
async function controlsWithoutOutline(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const visible = (style: CSSStyleDeclaration) =>
      style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled]), input, textarea, summary, [tabindex='0']",
      ),
    ];
    return controls
      .filter((el) => {
        el.focus({ focusVisible: true } as FocusOptions);
        return !visible(getComputedStyle(el)) && !visible(getComputedStyle(el, "::after"));
      })
      .map(
        (el) =>
          `${el.tagName} ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}`,
      );
  });
}

for (const path of PAGES) {
  test(`${path}: every focused control shows an outline`, async ({ page }) => {
    await page.goto(path);
    if (TOOL_PAGES.includes(path)) await loadSample(page);
    expect(await controlsWithoutOutline(page)).toEqual([]);
  });
}

test.describe("forced colours", () => {
  test.use({ forcedColors: "active" });

  for (const path of PAGES) {
    test(`${path}: focus stays visible`, async ({ page }) => {
      await page.goto(path);
      if (TOOL_PAGES.includes(path)) await loadSample(page);
      expect(await controlsWithoutOutline(page)).toEqual([]);
    });
  }

  for (const path of ["/tools", "/tools/base64", "/tools/totp", "/tools/data-inspector"]) {
    test(`${path}: the selected option stays distinguishable`, async ({ page }) => {
      await page.goto(path);
      const selected = page.locator('main button[aria-pressed="true"]').first();
      const unselected = page.locator('main button[aria-pressed="false"]').first();
      const background = (el: Element) => getComputedStyle(el).backgroundColor;
      expect(await selected.evaluate(background)).not.toBe(await unselected.evaluate(background));
    });
  }
});

test("every page with a switch between options is in the forced-colours list", async ({ page }) => {
  const withSwitch: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    if (await page.locator("main button[aria-pressed]").count()) withSwitch.push(path);
  }
  expect(withSwitch.sort()).toEqual(
    ["/tools", "/tools/base64", "/tools/totp", "/tools/data-inspector"].sort(),
  );
});

test("JSON is checked on paste, and an error keeps the last valid output", async ({ page }) => {
  await page.goto("/tools/json");
  const status = page.locator("#json-status");
  const input = page.getByLabel("JSON Input");
  await expect(status).toHaveAttribute("role", "status");
  await expect(input).toHaveAttribute("aria-describedby", "json-status");

  // No button press: typing settles, then the result appears.
  await input.fill('{"a":1,"big":12345678901234567890}');
  await expect(status).toContainText("Valid JSON");
  const output = page.getByLabel("Output", { exact: true });
  await expect(output).toContainText('"a": 1');
  // Lossless: a 20-digit integer is shown exactly as typed.
  await expect(output).toContainText("12345678901234567890");

  // Break the input: the status names the fault, the old output stays, marked stale.
  await input.fill('{"a":1,}');
  await expect(status).toContainText("Invalid JSON");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Output (last valid result)")).toContainText('"a": 1');
  await expect(page.getByRole("button", { name: "Copy output" })).toBeDisabled();
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);

  // "Go to error" puts the caret on the offending character.
  await page.getByRole("button", { name: "Go to error" }).click();
  await expect(input).toBeFocused();
  const selected = await input.evaluate((el: HTMLTextAreaElement) =>
    el.value.slice(el.selectionStart, el.selectionEnd),
  );
  expect(selected).toBe(",");
});

test("invalid JSON can be repaired, but only when the user applies it", async ({ page }) => {
  await page.goto("/tools/json");
  const input = page.getByLabel("JSON Input");
  const broken = "{name: 'Ada', id: 12345678901234567890,} // note";
  await input.fill(broken);

  await expect(page.getByText("This can be repaired:")).toBeVisible();
  // Offered, not applied.
  await expect(input).toHaveValue(broken);

  await page.getByRole("button", { name: "Apply repair" }).click();
  await expect(input).toHaveValue('{"name": "Ada", "id": 12345678901234567890} ');
  await expect(page.locator("#json-status")).toContainText("Valid JSON");
  await expect(page.getByText("This can be repaired:")).toHaveCount(0);
});

test("Ctrl+Enter formats, and an empty input gets an answer instead of a dead button", async ({ page }) => {
  await page.goto("/tools/json");
  const status = page.locator("#json-status");
  const input = page.getByLabel("JSON Input");

  await page.getByRole("button", { name: "Format" }).click();
  await expect(status).toContainText("Paste JSON first");
  await expect(input).toBeFocused();

  await input.fill('{"b":[1,2]}');
  await input.press("Control+Enter");
  await expect(status).toContainText("formatted");
  await expect(page.getByLabel("Output", { exact: true })).toHaveText('{\n  "b": [\n    1,\n    2\n  ]\n}');
});

test("the JSON Formatter and the Inspector keep their own pages", async ({ page }) => {
  await page.goto("/tools/json");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("JSON Formatter & Validator");
  await expect(page.getByLabel(/Expression/)).toHaveCount(0);

  await page.goto("/tools/data-inspector");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Inspector");
  await expect(page.getByLabel("JSONPath Expression")).toBeVisible();
  await expect(page.getByRole("group", { name: "Mode" })).toBeVisible();
});

test("the header switches between tools and marks the current one", async ({ page }) => {
  await page.goto("/tools/json");
  const switcher = page.getByRole("navigation", { name: "Tool switcher" });
  await expect(switcher.getByRole("link", { name: "JSON", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await switcher.getByRole("link", { name: "JWT" }).click();
  await expect(page).toHaveURL(/\/tools\/jwt$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("JWT");
});

test("FAQ answers are collapsed, open from the keyboard and stay in the page source", async ({ page }) => {
  await page.goto("/tools/json");
  const question = page.locator("details", { hasText: "Why is my JSON invalid?" });
  const answer = question.locator("p");
  await expect(answer).toBeHidden();
  // Present in the DOM while collapsed, so it stays indexable and searchable.
  await expect(answer).toHaveText(/trailing comma/);

  await question.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
});

test("tool pages still emit breadcrumb and FAQ structured data", async ({ page }) => {
  await page.goto("/tools/json");
  const types = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "{}")["@type"]));
  expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "FAQPage"]));
});

test.describe("paste anything", () => {
  const JWT =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTQyIiwiZXhwIjo5OTk5OTk5OTk5fQ.c2ln";

  test("a pasted JWT is detected and opened only on request, never via the URL", async ({ page }) => {
    await page.goto("/");
    const box = page.getByLabel(/^Paste a JWT/);
    await box.fill(JWT);
    await expect(page.locator("#paste-status")).toHaveText("Detected: a JWT.");
    await expect(page).toHaveURL(/\/$/);

    await page.getByRole("button", { name: "Open in JWT Inspector" }).click();
    await expect(page).toHaveURL(/\/tools\/jwt$/);
    await expect(page.getByLabel("JWT Token")).toHaveValue(JWT);
    await expect(page.getByRole("heading", { name: "Payload" })).toBeVisible();

    // Consumed: nothing left in storage, and a reload starts empty.
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
    await page.reload();
    await expect(page.getByLabel("JWT Token")).toHaveValue("");
  });

  test("gzipped Base64 reaches the JSON tool in two clicks", async ({ page }) => {
    // gzip of {"hello":"world","n":12345678901234567890}
    const encoded = await page.evaluate(async () => {
      const stream = new Blob(['{"hello":"world","n":12345678901234567890}'])
        .stream()
        .pipeThrough(new CompressionStream("gzip"));
      const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
      return btoa(String.fromCharCode(...bytes));
    });

    await page.goto("/");
    await page.getByLabel(/^Paste a JWT/).fill(encoded);
    await expect(page.locator("#paste-status")).toContainText("gzip-compressed Base64");
    await page.getByRole("button", { name: "Open in Base64 Encode/Decode" }).click();

    await expect(page).toHaveURL(/\/tools\/base64$/);
    await expect(page.getByLabel("Output", { exact: true })).toHaveValue(/"hello":"world"/);
    await expect(page.getByText("The output looks like JSON.")).toBeVisible();

    await page.getByRole("button", { name: "Open in JSON Formatter & Validator" }).click();
    await expect(page).toHaveURL(/\/tools\/json$/);
    await expect(page.locator("#json-status")).toContainText("Valid JSON");
    await expect(page.getByLabel("Output", { exact: true })).toContainText("12345678901234567890");
  });

  test("an ambiguous word is offered as a choice, with distinct button names", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel(/^Paste a JWT/).fill("password");
    await expect(page.locator("#paste-status")).toContainText("could be Base64, or plain text");
    await expect(page.getByRole("button", { name: "Open in Base64 Encode/Decode" })).toBeVisible();
    await page.getByRole("button", { name: "Encode with Base64 Encode/Decode" }).click();
    await expect(page.getByLabel("Input", { exact: true })).toHaveValue("password");
    await expect(page.getByRole("button", { name: "Encode" })).toHaveAttribute("aria-pressed", "true");
  });

  test("XML opens the Inspector in XML mode", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel(/^Paste a JWT/).fill("<a><b>1</b></a>");
    await page.getByRole("button", { name: "Open in JSON / XML Inspector" }).click();
    await expect(page.getByLabel("XML Input")).toHaveValue("<a><b>1</b></a>");
    await expect(page.locator("#inspector-status")).toContainText("Valid XML");
  });
});

// A JSX string attribute does not process JS escapes, so "…" written
// there reaches the user as six literal characters. This has happened three
// times; check what is actually rendered.
for (const path of PAGES) {
  test(`${path} shows no literal escape sequence`, async ({ page }) => {
    await page.goto(path);
    const leaked = await page.evaluate(() => {
      const escape = /\\u[0-9a-fA-F]{4}|\\n|\\t/;
      const attributes = ["placeholder", "aria-label", "title", "alt"];
      const fromAttributes = [...document.querySelectorAll("body *")].flatMap((el) =>
        attributes.map((name) => el.getAttribute(name) ?? "").filter((value) => escape.test(value)),
      );
      // Code samples in guides may show escapes on purpose.
      const prose = document.body.cloneNode(true) as HTMLElement;
      prose.querySelectorAll("code, pre, script, textarea").forEach((el) => el.remove());
      const fromText = (prose.textContent ?? "").match(escape) ?? [];
      return [...fromAttributes, ...fromText];
    });
    expect(leaked).toEqual([]);
  });
}

test("review regressions: BOM, output placeholder, next hop without a target", async ({ page }) => {
  await page.goto("/tools/json");
  // The empty output pane says what will appear in it.
  await expect(page.getByLabel("Output", { exact: true })).toHaveText("The result appears here.");
  // A byte-order mark in front of the document is tolerated.
  await page.getByLabel("JSON Input").fill('\uFEFF{"a":1}');
  await expect(page.locator("#json-status")).toContainText("Valid JSON");

  // Double-encoded Base64 decodes to Base64: no other tool takes that, so no offer.
  await page.goto("/tools/base64");
  await page.getByRole("button", { name: "Decode" }).click();
  await page.getByLabel("Input", { exact: true }).fill("U0dWc2JHOHNJRmR2Y214a0lRPT0=");
  await expect(page.getByLabel("Output", { exact: true })).toHaveValue("SGVsbG8sIFdvcmxkIQ==");
  await expect(page.getByText(/The output looks like/)).toHaveCount(0);
  // Base64URL is decoded by the tool the home page sends it to.
  await page.getByLabel("Input", { exact: true }).fill("PDw_Pz8-Pg");
  await expect(page.getByLabel("Output", { exact: true })).toHaveValue("<<???>>");
});

test("a UUID on the home page is offered as a choice, not announced as Base64", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/^Paste a JWT/).fill("550e8400-e29b-41d4-a716-446655440000");
  await expect(page.locator("#paste-status")).toContainText("could be Base64, or plain text");
  await expect(page.getByRole("button", { name: /^Encode with/ })).toBeVisible();
});
