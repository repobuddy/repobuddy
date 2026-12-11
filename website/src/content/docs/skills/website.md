---
title: website
description: Adds, deploys, or updates a docs website — `init` scaffolds Astro, `deploy` publishes it, `update` changes it. The site is Astro and Starlight in a monorepo, deployed from CI to the repo's git host.
---

`website` is a router for documentation website work. It picks one command and follows that command's instructions.

## When to use

- "add a docs website to this monorepo" or "set up Starlight in apps/web"
- "publish the docs to GitLab Pages" or "the site loads without CSS"
- "add a page to the docs" or "upgrade Starlight"

## Invoke

A bare `/website` lists the commands.

| Command | Use it when |
| --- | --- |
| `/website init` | The monorepo has no website. If an `astro.config.*` already exists outside `node_modules`, `init` does not apply and it offers `deploy` or `update`. |
| `/website deploy` | A static site exists and should be published from CI. |
| `/website update` | A site exists and should change: pages, sidebar, framework versions, or config. |

### init

Adds a private `<scope>/web` workspace package modeled on the Starlight site in `cyberuni/cyber-sdd`: a splash page and a
first guide written from the readme. It detects the package manager, workspaces, task runner, npm scope, and release-age
gate; picks `apps/web` when `apps/*` is a workspace, otherwise `website/`; and picks Astro, Starlight, and
`@astrojs/check` versions inside Starlight's peer range and the release-age window. It edits turbo or nx outputs,
`.gitignore`, biome, eslint, knip, pnpm build-script approvals, and changesets, adds a root `web` script, runs `deploy`,
records the site in `AGENTS.md`, then builds and type-checks. It confirms the site directory and package name first.

### deploy

Detects the host from the remote, finds the site and its build output, sets the base path the host serves at, writes a
CI job limited to the site directory, and turns on hosting where the host has a switch. It supports Astro, VitePress,
VuePress, Vite, Next.js static export, Create React App, Jekyll, and Hugo.

| Host | Hosting | CI |
| --- | --- | --- |
| GitHub | GitHub Pages | GitHub Actions |
| GitLab | GitLab Pages | GitLab CI |
| Codeberg | Codeberg Pages (git-pages) | Forgejo Actions |
| Bitbucket Cloud | `<workspace>.bitbucket.io` | Bitbucket Pipelines |
| Azure DevOps | Azure Static Web Apps | Azure Pipelines |

Self-hosted Forgejo and Gitea have no built-in static hosting: it sets the base path and hands the build command and
output directory to the host you pick. Tokens only you can create (Bitbucket, Azure) are reported as manual steps.

### update

Adds, moves, or removes pages and keeps the sidebar and internal links in step, updates a package's docs pages from its
source, and upgrades Astro and Starlight inside Starlight's peer range and the release-age window. A base-path or host
change goes to `deploy`. It ends by building and type-checking the site.

## Customize

Each command's instructions are a reference loaded by name with the `reference` skill from the `cyber-agentkit` plugin.
The skill ships a default of each. Another plugin can ship its own version, and a repository can override one section at
a time in `.agents/references/<name>.md`:

| Reference | Default |
| --- | --- |
| `website.init` | A private Starlight site in `apps/web` or `website/`, wired into the monorepo's checks |
| `website.deploy` | A CI job publishing to the static hosting of the repo's git host |
| `website.update` | Page, sidebar, version, and config changes that keep the build and deploy working |

Without `cyber-agentkit` installed, the skill reads its bundled defaults and no customization applies.

### Interfaces

`repobuddy` ships an interface for each reference: `website.init.interface`, `website.deploy.interface`, and
`website.update.interface`. Each lists, in order, the sections a version of the reference holds, and marks as required
the sections another reference points to by heading:

| Reference | Required sections |
| --- | --- |
| `website.init` | `Step 3: Resolve versions`, `Step 6: Deploy` |
| `website.deploy` | `Step 2: Locate the site and its framework`, `Step 3: Work out the build command` |
| `website.update` | none |

To check another plugin's version, install it with `repobuddy` and run, for each reference:

```sh
reference load website.init --default <repobuddy>/skills/website --trace
```

`<repobuddy>` is the installed `repobuddy` plugin or package folder. A `warning: interface-check:` line names each
section the version fails. No such line means it passes.

## Requirements

Node.js and the repo's package manager. Network access to look up package versions. Turning on hosting uses the host's
CLI or API, such as `gh` for GitHub Pages.

## Example

```
/website deploy publish the docs to GitLab Pages
```

More detail: [skill README](https://github.com/repobuddy/repobuddy/tree/main/packages/buddy/skills/website).
