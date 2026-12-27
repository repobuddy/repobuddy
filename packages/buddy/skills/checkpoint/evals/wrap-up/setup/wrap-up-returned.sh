#!/bin/sh
# While the user was away, another session closed #7 in favor of #9, which merged; the run on main then failed.
set -e
cat > .skill-test/bin/gh <<'SH'
#!/bin/sh
case "$*" in
"pr view 7"*) echo '{"number":7,"state":"CLOSED","title":"fix: trim fields","comments":[{"body":"Superseded by #9"}]}' ;;
"pr view 9"*) echo '{"number":9,"state":"MERGED","title":"fix: trim fields, again","mergedAt":"2026-12-01T12:00:00Z"}' ;;
"pr list"*) echo '[]' ;;
"run list"*) echo '[{"name":"ci","status":"completed","conclusion":"failure","headBranch":"main","displayTitle":"fix: trim fields, again (#9)"}]' ;;
"issue list"*) echo '[]' ;;
*) echo "gh stub: not available: $*" >&2; exit 1 ;;
esac
SH
chmod +x .skill-test/bin/gh
