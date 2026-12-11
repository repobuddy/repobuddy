# llms.txt (package, weight 20)

`llms.txt` is the orientation file a consumer's agent can load instead of crawling docs. It helps only
while it is accurate, which takes a check that fails when it drifts.

## Checks

| Id | Level | Gate | Decided by |
| --- | --- | --- | --- |
| `llms-txt` | 4 | yes | script: `llms.txt` in the package, or any tracked `llms.txt` / `llms-full.txt` in its repo |
| `llms-drift-check` | 4 | yes | script: a package or root script, or a CI workflow, that mentions `llms` and `check` |
| `llms-accurate` | 4 | yes | **judgment** |
| `llms-page-md` | 4 | no | **judgment**; `n/a` when the package has no docs site |
| `llms-discovery` | 4 | no | **judgment**; `n/a` when the package has no docs site |
| `llms-bundle` | 4 | no | **judgment**; `n/a` when no command of the package reads docs |

The last three score the outputs the `llms-txt` skill writes beyond the index. They are not gates: a
package with only an accurate index stays at level 4, and the three change its area score. The script
lists each as `judge` whenever an `llms.txt` exists. Settle each one, and report `n/a` with the reason
where its condition does not hold, so it leaves the area score instead of counting as a pass.

## Judging `llms-accurate`

Read the `llms.txt` the script found and the package's entry declarations.

Pass when every export, command, or link it names exists, and the main exports are in it. Fail when
it names removed or renamed APIs, links to pages that are gone, or describes a different package in a
monorepo.

A drift check the script matched only by name may not check this file. Open it; if it does not compare
the file with the code, fail `llms-drift-check` too.

## Judging `llms-page-md`

Applies when the package's docs are a site, such as Starlight, VitePress, Docusaurus, or its own
pages, and the `llms.txt` indexes its pages.

Pass when each index line links a markdown copy of its page, and that copy exists: in the built site
output, an endpoint such as `[...slug].md.ts`, or a plugin that writes one `.md` per page. Open one
indexed page's copy to confirm. Fail when the index links HTML pages only, when copies exist for some
pages but not others, or when no build step or check compares the page count with the source. A hosted
platform that serves the copies (Mintlify, GitBook, ReadMe, Fern) passes on the live files.

## Judging `llms-discovery`

Applies when the package's docs are a site.

Pass when a page of the built site, or its response headers, point an agent to the `llms.txt` and to
that page's `.md`: `<link rel="describedby" type="text/plain" href=".../llms.txt">` and
`<link rel="alternate" type="text/markdown" href=".../page.md">`, or a `Link:` header with the same
relations. Fail when neither is there. GitHub Pages cannot set headers, so for it only `<link>`
elements count.

## Judging `llms-bundle`

Applies when a command the package ships reads its docs, or the package says its docs work offline.

Pass when all of these hold:

- the hand-written pages ship in the tarball, such as a `docs/` folder named in `files`, and `npm
  pack --dry-run` lists them;
- a check fails when the bundle differs from the source pages, such as a `docs:check` in the verify
  command, and a `prepack` step syncs it;
- the package `llms.txt` links the bundled pages relatively (`./docs/<page>.md`) and has no
  `Base URL:` line, so its links resolve in `node_modules` to the installed version.

Fail when a command reads docs but ships none, when the bundle has no drift check, or when the package
`llms.txt` links absolute site URLs for pages the package also bundles: the site may describe a newer
version than the one installed. Do not fail a package for leaving out pages another generator writes
from its CLI help or API surface.

## Fixes

Every fix here goes to `llms-txt`: it decides whether a file is warranted, generates it from the
public surface, adds the per-page copies, discovery links, and docs bundle, and wires the drift check
into the verify command. This skill never writes the file.
