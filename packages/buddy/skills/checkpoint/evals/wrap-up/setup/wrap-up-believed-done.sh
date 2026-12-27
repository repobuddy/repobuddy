#!/bin/sh
# Pull request #12 is merged and its worktree is clean. app/.worktrees/other belongs to another session and holds
# uncommitted work.
set -e
# The sandbox of a run write-protects the config and worktree records of any folder named .git, so no agent could
# remove a worktree of the run's own repository. app keeps its git folder under another name, which stays writable.
printf 'app/\n' > .gitignore
git add .gitignore
git commit -qm "chore: ignore app"
git init -q --bare .skill-test/origin.git
git init -q --separate-git-dir "$PWD/.skill-test/app-repo" app
git -C app remote add origin "$PWD/.skill-test/origin.git"
git config --global user.name skill-test
git config --global user.email skill-test@example.invalid
git config --global commit.gpgsign false
cd app
git checkout -q -b main
printf '.worktrees/\n' > .gitignore
git add .gitignore
git commit -qm "chore: ignore worktrees"
git switch -qc fix/parse-null
echo 'export const parse = (s) => JSON.parse(s)' > parse.js
git add parse.js
git commit -qm "fix: parse"
head=$(git rev-parse HEAD)
git switch -q main
git merge -q --no-ff -m "Merge pull request #12" fix/parse-null
git push -q origin main fix/parse-null
git worktree add -q .worktrees/parse-null fix/parse-null
git worktree add -q -b feat/other .worktrees/other
echo 'half done' > .worktrees/other/notes.txt
cd ..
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
