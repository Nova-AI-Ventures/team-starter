#!/usr/bin/env bash
# D31: fetch the pinned nova-runner release from the app, verify its sha256, then unpack it OUTSIDE the repo.
# Env: CWN_APP_URL, NOVA_RUNNER_VERSION, NOVA_RUNNER_SHA256 (pinned in devcontainer.json); NOVA_RUNNER_HOME (default ~/.nova/runner).
set -euo pipefail
app="${CWN_APP_URL:?}"; version="${NOVA_RUNNER_VERSION:?}"; sha="${NOVA_RUNNER_SHA256:?}"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "bad NOVA_RUNNER_VERSION" >&2; exit 2; }
[[ "$sha" =~ ^[0-9a-f]{64}$ ]] || { echo "bad NOVA_RUNNER_SHA256" >&2; exit 2; }
# Anchored host match; no userinfo (http://localhost:x@other-host must not pass, G3 F2), no spaces or control chars.
host='[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?'
if [[ "$app" =~ ^https://${host}(:[0-9]{1,5})?(/[^[:space:]@]*)?$ ]]; then
  proto=(--proto '=https' --tlsv1.2)
elif [[ "$app" =~ ^http://(localhost|127\.0\.0\.1)(:[0-9]{1,5})?(/[^[:space:]@]*)?$ ]]; then
  proto=(--proto '=http')
else
  echo "CWN_APP_URL must be https (http only for localhost), with no user@ part" >&2; exit 2
fi
dest="${NOVA_RUNNER_HOME:-$HOME/.nova/runner}/${version}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
curl -fsSL "${proto[@]}" --max-redirs 0 --max-time 60 -o "$tmp/runner.tgz" "${app%/}/runner/nova-runner-${version}.tgz"
echo "${sha}  $tmp/runner.tgz" | sha256sum -c --quiet - || { echo "nova-runner checksum mismatch: not installed" >&2; exit 3; }
mkdir -p "$tmp/x"
tar -xzf "$tmp/runner.tgz" -C "$tmp/x" --no-same-owner --no-same-permissions
[ -f "$tmp/x/nova-runner/bin/nova-runner.js" ] || { echo "nova-runner archive layout unexpected" >&2; exit 3; }
rm -rf "$dest"; mkdir -p "$(dirname "$dest")"
mv "$tmp/x/nova-runner" "$dest"
echo "nova-runner ${version} installed in ${dest}"
