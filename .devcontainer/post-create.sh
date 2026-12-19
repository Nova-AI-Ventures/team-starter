#!/usr/bin/env bash
# Runs once when the workspace is created. Installs the official Claude Code and Codex CLI (pinned, unmodified) and the nova-runner.
set -euo pipefail
# D39: CLAUDE_CONFIG_DIR (devcontainer.json) lives in /workspaces, outside this repo, so it survives rebuilds.
# D16: NOVA_RUNNER_STATE (resume ids, worker worktrees) likewise; the runner also creates it (0700) if missing.
for cfg in "${CLAUDE_CONFIG_DIR:?set in devcontainer.json}" "${NOVA_RUNNER_STATE:?set in devcontainer.json}"; do
  mkdir -p "$cfg" 2>/dev/null || { sudo mkdir -p "$cfg" && sudo chown -R "$(id -u):$(id -g)" "$(dirname "$cfg")"; }
  chmod 700 "$cfg"
done
version="${CLAUDE_CODE_VERSION:?pinned in devcontainer.json}"
npm install -g "@anthropic-ai/claude-code@${version}"
claude --version | grep -q "(Claude Code)" || { echo "claude --version did not report the official Claude Code" >&2; exit 1; }

# D35: official Codex CLI (pinned) + bubblewrap, which its workspace-write sandbox uses on Linux.
codex_version="${CODEX_VERSION:?pinned in devcontainer.json}"
npm install -g "@openai/codex@${codex_version}"
[ "$(codex --version)" = "codex-cli ${codex_version}" ] || { echo "codex --version did not report codex-cli ${codex_version}" >&2; exit 1; }
sudo apt-get update -qq && sudo apt-get install -y -qq bubblewrap || echo "bubblewrap not installed; Codex may not be able to sandbox commands."

# nova-runner (D31): pinned release from the app, sha256-verified, installed outside the repo (~/.nova/runner/<version>).
bash .devcontainer/install-runner.sh || echo "nova-runner not installed; the workspace still works for manual claude use."
if [ "${NOVA_RUNNER_BACKEND:-claude}" = "codex" ]; then
  echo "Next: run 'codex login --device-auth' once to sign in with your own ChatGPT plan. Your sign-in stays in this workspace."
else
  echo "Next: run 'claude' once to sign in with your own Claude account. Your sign-in stays in this workspace."
fi
