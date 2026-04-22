---
name: review-board
description: Run a focused multi-reviewer code review on the current diff or a user-specified change. Use when the user asks for a thorough review, best-practices review, PR review, or a merged report from multiple reviewer personas.
disable-model-invocation: true
---

Run a multi-reviewer review on this change.

Target:
$ARGUMENTS

Workflow:
1. Determine the review target.
   - If arguments identify a PR, branch, path, or commit range, use that.
   - Otherwise review the current diff.
2. Inspect the diff and impacted files.
3. Delegate to these reviewer subagents when relevant:
   - security-reviewer
   - maintainability-reviewer
   - performance-reviewer
   - test-reviewer
   - architecture-reviewer
4. Ask each reviewer to:
   - inspect the same target
   - focus only on its specialty
   - return concrete findings with file and line references
   - avoid repeating obvious overlaps with other reviewers
5. Merge the results into one report.
6. Deduplicate overlapping findings.
7. Present the final review grouped by:
   - Important
   - Nit
   - Acceptable risk
8. End with:
   - missing tests
   - top 3 fixes before merge
   - short overall merge recommendation

Output rules:
- Be concise but specific.
- Prefer real bugs and regressions over style feedback.
- Do not invent issues without a concrete failure mode.
- If the diff is very small, skip reviewers that are clearly irrelevant.