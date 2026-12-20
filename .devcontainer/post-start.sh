#!/usr/bin/env bash
# Codespaces wrapper (D9): the only place that knows about Codespaces. Finds the pairing token and starts the runner.
# The runner core itself is workspace-agnostic (same runner on a laptop or VM).
set -uo pipefail
echo "Back to Code with Nova: ${CWN_APP_URL:-https://codewithnova.com}/app"
runner="${NOVA_RUNNER_HOME:-$HOME/.nova/runner}/${NOVA_RUNNER_VERSION:-none}/bin/nova-runner.js"
[ -f "$runner" ] || { echo "nova-runner not installed; skipping."; exit 0; }

token_file="${HOME}/.config/nova-runner/token"
mkdir -p "${HOME}/.cache/nova-runner"
# D93: no token yet → this Codespace pairs itself (its own GitHub sign-in proves who opened which team repo). No token copy.
if [ -z "${CWN_PAIRING_TOKEN:-}" ] && [ ! -f "$token_file" ]; then
  node "$runner" pair --app "${CWN_APP_URL}" >>"${HOME}/.cache/nova-runner/runner.log" 2>&1 || true
fi
if [ -z "${CWN_PAIRING_TOKEN:-}" ] && [ ! -f "$token_file" ]; then
  echo "Not paired yet: open Setup in Code with Nova and tap Connect GitHub again (log: ~/.cache/nova-runner/runner.log)."
  exit 0
fi
if [ -z "${CWN_PAIRING_TOKEN:-}" ] && [ "$(stat -c %a "$token_file")" != "600" ]; then
  echo "Refusing $token_file: permissions must be 600." >&2
  exit 1
fi

mkdir -p "${HOME}/.cache/nova-runner"
NOVA_RUNNER_KIND=codespace nohup node "$runner" --app "${CWN_APP_URL}" --workspace "$PWD" \
  >>"${HOME}/.cache/nova-runner/runner.log" 2>&1 &
echo "nova-runner started (log: ~/.cache/nova-runner/runner.log)."
