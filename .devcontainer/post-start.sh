#!/usr/bin/env bash
# Codespaces wrapper (D9): the only place that knows about Codespaces. Finds the pairing token and starts the runner.
# The runner core itself is workspace-agnostic (same runner on a laptop or VM).
set -uo pipefail
echo "Back to Code with Nova: ${CWN_APP_URL:-https://codewithnova.com}/app"
runner="${NOVA_RUNNER_HOME:-$HOME/.nova/runner}/${NOVA_RUNNER_VERSION:-none}/bin/nova-runner.js"
# runner ≥ 0.4.0 updates itself (plan §4) and flips ~/.nova/runner/current: start that one when it is newer than the pin (the pin = the
# first-boot seed); a rebuilt Codespace boots on the pin and is updated at connect
cur="$(basename "$(readlink "${NOVA_RUNNER_HOME:-$HOME/.nova/runner}/current" 2>/dev/null)" 2>/dev/null)"
if [[ "$cur" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] && [ -f "${NOVA_RUNNER_HOME:-$HOME/.nova/runner}/current/bin/nova-runner.js" ] \
  && [ "$cur" != "${NOVA_RUNNER_VERSION:-}" ] && [ "$(printf '%s\n%s\n' "${NOVA_RUNNER_VERSION:-0.0.0}" "$cur" | sort -V | tail -1)" = "$cur" ]; then
  runner="${NOVA_RUNNER_HOME:-$HOME/.nova/runner}/current/bin/nova-runner.js"
fi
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

log="${HOME}/.cache/nova-runner/runner.log"
# setsid: the runner gets its own session, so the hang-up when this postStart session ends can't reach it (Node resets signal handlers at
# startup, so nohup alone does NOT protect node; runner < 0.3.1 died seconds after every Codespace restart). -w: if setsid has to fork,
# it waits, so $! stays alive exactly as long as the runner.
detach=""
command -v setsid >/dev/null && detach="setsid -w"
NOVA_RUNNER_KIND=codespace $detach nohup node "$runner" --app "${CWN_APP_URL}" --workspace "$PWD" </dev/null >>"$log" 2>&1 &
pid=$!
# alive check: a runner that stops at once (CLI check, bad token, ...) gets a clear line here and in the log
sleep 3
if kill -0 "$pid" 2>/dev/null && ! grep -q '^State:[[:space:]]*Z' "/proc/$pid/status" 2>/dev/null; then
  echo "nova-runner started (log: ~/.cache/nova-runner/runner.log)."
else
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) post-start: nova-runner stopped within 3s of starting" >>"$log"
  echo "nova-runner stopped right after starting: see ~/.cache/nova-runner/runner.log" >&2
fi
