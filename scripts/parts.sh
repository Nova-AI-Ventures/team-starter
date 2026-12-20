# Sourced by scripts/check, test-affected, test-all (team/standards.md [layout], [ci]).
# A Node part = projects/<project>/<part> or shared/<name> with a package.json (the root package.json workspaces). npm skips matched
# folders without one, but `npm <cmd> -w <folder>` fails on them, so only folders with a package.json are listed.
node_parts() {
  local d
  for d in projects/*/*/ shared/*/; do [ -f "${d}package.json" ] && echo "${d%/}"; done
  return 0
}
# "-w a -w b ..." for npm
ws_args() { local p; for p in "$@"; do printf -- '-w\n%s\n' "$p"; done; }
