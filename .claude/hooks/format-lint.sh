#!/bin/bash
# PostToolUse(Write): formatea y revisa los archivos recién creados.
input=$(cat)
[ "$(jq -r '.tool_response.type // empty' <<<"$input")" = "create" ] || exit 0
file=$(jq -r '.tool_input.file_path // empty' <<<"$input")
case "$file" in "$CLAUDE_PROJECT_DIR"/*) ;; *) exit 0 ;; esac
[ -f "$file" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0

# Código 2: Claude recibe stderr y puede corregir el archivo.
out=$(npx --no-install prettier --write --ignore-unknown "$file" 2>&1) || { echo "$out" >&2; exit 2; }
case "$file" in
  *.js|*.jsx|*.ts|*.tsx|*.mjs|*.cjs)
    out=$(npx --no-install eslint --fix --no-warn-ignored "$file" 2>&1) || { echo "$out" >&2; exit 2; } ;;
esac
