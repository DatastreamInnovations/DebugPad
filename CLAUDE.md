# Project overview
- This repository is a website/debugging-focused product.
- Prioritize safe, deterministic changes over broad refactors.
- Default goal: understand the root cause first, then make the smallest fix that solves it.

# Working style
- For multi-file work, explore first and propose a short plan before editing.
- Keep diffs focused; avoid unrelated refactors.
- Reuse existing utilities and components before adding new ones.
- Prefer small, verifiable steps.
- After changes, run the most relevant checks.
- For UI changes, explain exactly how to verify in the browser.

# Commands
- Install: npm install
- Dev: npm run dev
- Lint: npm run lint
- Typecheck: npm run typecheck
- Test: npm test
- Build: npm run build
- Accessibility (real browser, needs a build first): npm run test:e2e

# Product priorities
- Preserve existing UX unless a change clearly improves usability.
- Keep copy concise and precise.
- Avoid exaggerated privacy, security, or performance claims.
- Do not add dependencies unless necessary.

# Common tasks
- For debugging, identify the narrowest failing surface first: build, typecheck, lint, runtime, routing, data flow, or browser-only behavior.
- For new pages, include good headings, internal links, and metadata.
- For JSON/XML tooling, preserve formatting fidelity and avoid lossy transforms unless requested.

# Constraints
- Do not edit generated files unless explicitly asked.
- Do not modify lockfiles unless dependency changes are required.
- Do not change deployment, auth, billing, analytics, or secrets-related config unless the task requires it.

# Review expectations
- When asked to review, prefer read-only analysis.
- Report issues with file names, line references, severity, and the smallest safe fix.
- Separate must-fix issues from optional improvements.