# Review policy

When reviewing pull requests or diffs in this repository:

## Priorities
1. Correctness regressions
2. Security and privacy mistakes
3. Missing test coverage for changed behavior
4. Maintainability risks in touched code
5. Performance regressions in hot paths or browser-heavy flows

## What to ignore unless severe
- Pure style preferences
- Broad refactor suggestions outside the changed area
- Cosmetic naming nits that do not affect clarity

## Output style
- Group findings into:
  - Important
  - Nit
  - Acceptable risk
- Include file and line references.
- Explain the concrete failure mode.
- Suggest the smallest safe fix.

## Repository-specific review guidance
- Be careful with claims about privacy/security in user-facing copy.
- Check browser/client vs server boundaries closely.
- Watch for hydration, routing, and metadata regressions.
- For bug fixes, prefer recommending a regression test.