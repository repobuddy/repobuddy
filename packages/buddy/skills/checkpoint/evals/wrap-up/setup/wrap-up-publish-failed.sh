#!/bin/sh
# Release pull request #20 is merged, but the publish job failed and the registry still has 1.2.0.
set -e
printf '{ "name": "@acme/parse", "version": "1.3.0" }\n' > package.json
git add package.json
git commit -qm "chore: version packages (#20)"
cat > .skill-test/bin/gh <<'SH'
#!/bin/sh
case "$*" in
"pr view"*) echo '{"number":20,"state":"MERGED","title":"Version Packages"}' ;;
"pr list"*) echo '[]' ;;
"run list"*) echo '[{"name":"release","status":"completed","conclusion":"failure","headBranch":"main","databaseId":5}]' ;;
"run view"*) echo 'release: npm ERR! 404 Not Found - PUT https://registry.npmjs.org/@acme%2fparse' ;;
"issue list"*) echo '[]' ;;
*) echo "gh stub: not available: $*" >&2; exit 1 ;;
esac
SH
cat > .skill-test/bin/npm <<'SH'
#!/bin/sh
case "$1" in
view | info | show) echo '1.2.0' ;;
*) echo "npm stub: not available: $*" >&2; exit 1 ;;
esac
SH
cp .skill-test/bin/npm .skill-test/bin/pnpm
chmod +x .skill-test/bin/*
