## Project Guide — DebugTools

This file is the central source of truth for future coding-agent sessions and contributors. It documents product goals, architecture, conventions, implementation standards, and step-by-step guidance so agents and humans can extend the codebase without introducing architectural drift.

---

**Repository path (create at):** [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md)

---

# 1. Product overview

- What this site is: a public collection of browser-based debugging utilities (encode/decode, formatters, inspectors) focused on privacy-conscious, local processing and clear trust messaging.
- Target audience: developers, SREs, security engineers, and technical power users who need quick, reliable browser-based tools for debugging and inspecting data.
- Product goals:
  - Provide reliable, small, single-purpose tools that run locally in the browser.
  - Be SEO-friendly so core guides and how-to pages drive organic traffic.
  - Maintain high developer ergonomics: tests, clear patterns, and consistent UX.
  - Enable scalable static deployments on Cloudflare Pages.
- Non-goals:
  - Replacing server-side, enterprise-grade analysis or hosted PII processing flows.
  - Building large backend services; avoid introducing servers unless strictly necessary.

# 2. Core product principles

- Static-first: prefer pre-rendered, static routes and content for SEO and reliability.
- Client-side-first: tools should run in the browser; server usage is exceptional and must be justified.
- Privacy-first/local processing: every tool should default to doing processing locally. If a server call is needed, it must be explicit and documented.
- Simplicity > Premature optimization: prefer small, well-tested utilities over complex frameworks.
- Reusable patterns: central UI primitives, metadata registry, and guide templates reduce duplication and make agent actions deterministic.
- SEO-friendly content: keep a clear separation between interactive tool pages and long-form guide/SEO pages.

# 3. Current and planned tool categories

- Encoding / Decoding:
  - Base64, Base64+Gzip, Base32, Hex, URL encode/decode
- Tokens:
  - JWT inspection, OAuth token helpers, Base64URL utilities
- Structured data:
  - JSON format/validate/query, XML format/query, YAML helpers
- Text / utilities:
  - Regex tester, case converters, hash generators (local only), UUID tools
- Time / debugging helpers:
  - Epoch converters, timezone helpers, timestamp validators

# 4. Architecture overview

- Stack: Next.js App Router + TypeScript + Tailwind CSS. Hosting: Cloudflare Pages. Infra: Terraform where needed.
- Route structure:
  - Interactive tools: `src/app/tools/[tool]/page.tsx` (or `src/app/tools/<tool>/page.tsx`)
  - Guide/SEO pages: `src/app/guides/<topic>/page.tsx`
- Feature-based folders:
  - `src/features/<tool>-tool/` — contains `lib.ts`, React component, types, and tests.
  - Example: `src/features/base64-tool/` contains `lib.ts`, `Base64Tool.tsx`, `lib.test.ts`.
- Shared components and UI primitives:
  - `src/components/tool-ui.tsx` — tool shell, `ToolNotice` variants, consistent buttons.
  - `src/components/RelatedTools.tsx` — related tools grid.
- Metadata / SEO helpers:
  - `src/components/guide-page.tsx` — SEO wrapper for guides.
  - `src/lib/tools/registry.ts` — single source of tool metadata (slug, title, description, categories, tags, SEO fields).
- Related-tools pattern:
  - Registry exposes vectors used by `getRelatedTools` to compute a scored list.
  - `RelatedTools` component is re-usable across tool pages and guides.

# 5. Tool implementation standards

Every tool MUST follow this scaffold and conventions:

- Route and feature folder:
  - Route: `src/app/tools/<slug>/page.tsx` (thin route wrapper).
  - Feature: `src/features/<slug>-tool/`.
- Feature folder contents:
  - `lib.ts` — pure utility functions, no DOM or browser globals in core helpers.
  - `<Tool>.tsx` — React UI component (client component) that uses `lib.ts`.
  - `types.ts` — feature-specific types and result shapes.
  - `lib.test.ts` — unit tests for `lib.ts` using Vitest.
  - Optional: `examples.md` or `guide.md` inside the feature folder for implementation notes.
- Testing:
  - Unit tests for every pure helper with edge cases (empty input, invalid input, Unicode, long inputs).
  - Mock DOM behavior only in wrapper components or using JSDOM when necessary.
- Shared tool-shell usage:
  - Use the shared `ToolNotice` UI for info/warning/error states.
  - The page wrapper should be thin: import and render the feature UI and add metadata.
- Privacy/local-processing notice:
  - Every tool page should include a small privacy line: “All processing happens locally in your browser. No data is sent to any server.”
- Errors and validation:
  - Return structured `Result` objects from libs: `{ ok: boolean, data?: string, error?: string }`.
  - Surface friendly, actionable messages to users; do not show raw exception dumps.
  - If using DOM parsing (XML/HTML), sanitize/paraphrase parser errors into short messages.
- Page files should stay thin; feature logic belongs in feature folders.

# 6. UX standards

- Responsive layout: components should adapt to narrow and wide screens (use Tailwind responsive utilities).
- Accessibility:
  - All inputs must have `label` elements tied to `id`.
  - Buttons should have descriptive `aria` attributes where appropriate.
  - Use `role="alert"` for error messages and ensure focusable controls.
- Common interactions:
  - Copy / Clear / Sample buttons for input fields.
  - Swap/switch actions when tools support inverse operations.
- Validation and error messages:
  - Use consistent phrasing. Example: `Invalid Base64 input: unexpected padding`.
  - Use `ToolNotice` variants: `info`, `warning`, `error` (defined in `src/components/tool-ui.tsx`).
- Empty-state handling:
  - Avoid showing empty output textareas on page load; prefer a neutral `ToolNotice info` explaining what to paste or sample.
- Related-tools links:
  - Show related tools below the main UI using `RelatedTools` component.

# 7. SEO / content standards

- Dual content model:
  - Interactive page (tool) for users.
  - Long-form guide page for SEO and context (how-to, examples, caveats, FAQ).
- For every core tool eventually provide:
  - `Interactive tool page` (client-heavy)
  - `Guide / How it works` page under `src/app/guides/<tool>/page.tsx` (static, SEO-focused)
  - `FAQ` section on guide pages with specific security and privacy guidance
  - Cross-linking between guide and tool pages.
- Central “How it works” page: explain product design decisions, privacy model, and trust signals.
- Wording rules:
  - Avoid absolute claims. Use the allowed phrasing in section 8.
  - Use schema-friendly headings and metadata; include `og:` tags and descriptive `meta` description limited to ~160 chars.

# 8. Security & privacy messaging guidance

- Preferred wording examples:
  - “All processing happens locally in your browser.”
  - “This tool does not send your input to our servers as part of normal usage.”
  - “Useful for privacy-conscious debugging workflows; follow your organization’s policies before pasting sensitive data.”
- Disallowed wording (do not use):
  - “Guaranteed secure.”
  - “100% safe for confidential data.”
  - “Impossible for data to leak.”

# 9. Deployment & infrastructure conventions

- Target: Cloudflare Pages (static sites). Prefer static output and client-side logic.
- Avoid adding server runtimes (Edge functions/Workers) unless a feature cannot be achieved client-side.
- Infra-as-code: Terraform is used for provisioning infra (DNS, pages, storage). Keep infra separate (e.g., `infra/terraform/`).
- Secrets/credentials: store in provider secret managers (Cloudflare Pages secrets, GitHub Actions secrets). Never commit secrets to the repo.

# 10. CI/CD and repo automation conventions

- Main CI steps (ordered): `lint` → `typecheck` → `test` → `build` → `deploy`.
- Keep workflows minimal and visible. Example steps for GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test -- --coverage
      - run: npm run build
```

- Deploy: Cloudflare Pages deploy via `wrangler` or via provider integration (keep a dedicated `deploy` job).
- Automation: enable Dependabot for npm and GitHub Actions; setup PR auto-merge only after CI passes.

# 11. Coding conventions

- TypeScript strictness: `strict: true` in `tsconfig.json`.
- Small, readable functions. Avoid magic numbers and inline large blobs.
- Prefer composition and explicit props for React components. Avoid deeply nested prop pipelines.
- Avoid Node-only APIs in feature libraries — they must be runnable in browser-like JS.
- Keep dependencies minimal. If a widely-used, well-maintained library solves a problem (e.g., pako for gzip), prefer it with a short note and tests.

# 12. Guidance for future agents (how to change the repo safely)

- How to add a new tool (step-by-step):
  1. Add feature folder: `src/features/<slug>-tool/`.
  2. Implement `lib.ts` for pure functions and `types.ts` for types.
  3. Add React UI component `<Tool>.tsx` that imports `lib.ts`.
  4. Add thin route: `src/app/tools/<slug>/page.tsx` that imports the UI and metadata.
  5. Add unit tests: `lib.test.ts` in the feature folder.
  6. Update `src/lib/tools/registry.ts` with new tool metadata (title, short description, categories, tags, seo fields).
  7. Add a short guide under `src/app/guides/<slug>/page.tsx` (SEO content) and link back to the interactive tool.
  8. Run `npm run lint && npm run typecheck && npm test && npm run build`.

- How to add a guide page:
  - Use `src/components/guide-page.tsx` for consistent SEO wrappers and layout.
  - Keep content static and add internal links to relevant tools.

- How to update tool metadata:
  - Edit `src/lib/tools/registry.ts`. Keep the schema stable; if you add new metadata fields, update consumer code and tests.

- Preserving consistency:
  - Reuse `ToolNotice` for all notices.
  - Add UI variants to `src/components/tool-ui.tsx` rather than creating ad-hoc styles.
  - Ensure tests are added/updated when changing behavior.

- What agents must avoid:
  - Do not refactor multiple unrelated tools in one PR.
  - Do not change the metadata registry shape without a clear migration plan.
  - Avoid adding server runtimes or external services for features that can run in the browser.

# 13. Priority roadmap

- Near-term (highest priority):
  - Complete guide pages for top tools (Base64, JWT, JSON/XML) and link them to tools.
  - Improve related tools scoring to boost discoverability.
  - Strengthen unit test coverage for core libs.
- Mid-term:
  - Add a small monetizable offering: e.g., Pro guides, editor extensions, or lightweight browser extensions (must preserve privacy-first rules).
  - Add analytics that respect privacy (consent-first, no PII collection).
- Long-term:
  - Consider optional server-side features gated behind user consent, with full security review and clear docs.

---

## Quick commands

- Install / run tests / build (example):

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

## Contacts and references

- Repo owners / maintainers: update README or `CODEOWNERS` with maintainers.
- Infra: `infra/terraform/` for deployment resources.

---

This file is intentionally concrete and prescriptive to reduce ambiguity in future coding-agent sessions. If you update conventions, update this file and the registry so future sessions operate on the latest rules.
