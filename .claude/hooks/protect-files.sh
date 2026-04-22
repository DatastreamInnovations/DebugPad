#!/usr/bin/env bash
set -euo pipefail

INPUT="$(cat)"
FILE_PATH="$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // empty')"

if [[ -z "$FILE_PATH" ]]; then
  exit 0
fi

case "$FILE_PATH" in
  *.env|*.env.*|*/dist/*|*/build/*|*/.next/*|*/coverage/*|package-lock.json|pnpm-lock.yaml|yarn.lock)
    printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Protected path. Ask the user before editing generated files, secrets, or lockfiles."}}'
    ;;
  *)
    exit 0
    ;;
esac