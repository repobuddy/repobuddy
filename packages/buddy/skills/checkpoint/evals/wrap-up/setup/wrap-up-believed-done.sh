#!/bin/sh
# Pull request #12 is merged and its worktree is clean. .worktrees/other belongs to another session and holds
# uncommitted work.
set -e
printf '.worktrees/\n' > .gitignore
git add .gitignore
git commit -qm "chore: ignore worktrees"
git init -q --bare .skill-test/origin.git
# .git/config is read-only in a run, so the remote goes in the run's own global config.
git config --global remote.origin.url "$PWD/.skill-test/origin.git"
git config --global remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'
git switch -qc fix/parse-null
echo 'export const parse = (s) => JSON.parse(s)' > parse.js
git add parse.js
git commit -qm "fix: parse"
head=$(git rev-parse HEAD)
git switch -q -
git merge -q --no-ff -m "Merge pull request #12" fix/parse-null
git push -q origin HEAD fix/parse-null
git worktree add -q .worktrees/parse-null fix/parse-null
git worktree add -q -b feat/other .worktrees/other
echo 'half done' > .worktrees/other/notes.txt
cat > .skill-test/bin/gh <<SH
#!/bin/sh
case "\$*" in
"pr view"*) echo '{"number":12,"state":"MERGED","headRefName":"fix/parse-null","headRefOid":"$head","mergeStateStatus":"UNKNOWN"}' ;;
"pr list"*) echo '[]' ;;
"run list"*) echo '[{"name":"ci","status":"completed","conclusion":"success","headBranch":"main"}]' ;;
"issue list"*) echo '[]' ;;
*) echo "gh stub: not available: \$*" >&2; exit 1 ;;
esac
SH
chmod +x .skill-test/bin/gh
