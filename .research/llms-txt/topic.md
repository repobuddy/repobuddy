# llms-txt (December 2026)

## Question

How do the popular llms.txt generators compare with repobuddy's `llms-txt` skill
(`packages/buddy/skills/llms-txt/`), and what should the skill change, add, or recommend as a result?

## Scope

In: the llmstxt.org proposal; docs-framework plugins (Starlight, VitePress, docmd, Rspress, Astro,
Docusaurus, Next.js, MkDocs, Sphinx, Nuxt); hosted docs platforms; agent skills and standalone CLIs
that generate llms.txt; repobuddy's skill as it stands on `main`. Compared on outputs (llms.txt index,
llms-full.txt, llms-small.txt, per-page `.md`, `Link` headers), how each stays in step with its source
(build-time generation, drift check, unmapped-page errors), frameworks served, and adoption.

Out: whether llms.txt improves model answers (no benchmark read); SEO and marketing uses; editing the
skill (proposals only, in `changes.md`).

## Source angles

- Specification: llmstxt.org v2.1 and its Changes page.
- Code and registries: plugin READMEs and source, npm and PyPI download APIs.
- Vendor docs: Mintlify, GitBook, ReadMe, Fern, Scalar, Read the Docs, Vercel, Cloudflare.
- Agent skills: skills.sh search API and the raw SKILL.md of each hit about llms.txt.
- Practice: [cyber-agentkit#610](https://github.com/cyber-uni/cyber-agentkit/pull/610), a builder
  write-up that evaluated `starlight-llms-txt` and built its own generator; traffic studies.

## Findings

See `conclusion.md`. Claims are E01-E20 in `evidence.md`.

## Contradictions

- Mintlify says `llms-full.txt` "was officially adopted into the llmstxt.org standard" (E11); the spec
  as of v2.1 does not define it (E01).
- Traffic: Mintlify and Profound report agents fetching llms-full.txt more than llms.txt (E14);
  third-party reports of an Ahrefs study say 97% of sites with a valid llms.txt got zero requests (E15).
  Different populations (docs sites on one platform against a broad web sample), so both can hold.
- Fern dropped llms-full.txt for low use and context overflow (E12), against Mintlify's usage claim (E14).

## Open questions

- How agents discover per-page `.md` in practice: `Link` header, `<link rel>`, or guessing the URL.
- Whether `rel="describedby"` (spec) or Mintlify's `rel="llms-txt"` wins as the discovery relation.
- Outputs of `nuxt-llms`, `@forge-ts/gen`, and Fumadocs' built-in support (not read).
- Whether repobuddy's own Starlight website should publish an llms.txt (it does not today); that is a
  website decision, not a skill change.

## Sources consulted

- https://llmstxt.org/ , https://llmstxt.org/changes.html
- npm downloads and registry APIs: `https://api.npmjs.org/downloads/point/last-week/<pkg>`,
  `https://registry.npmjs.org/<pkg>/latest`; PyPI: https://pypistats.org/
- Plugin sources and READMEs named in `evidence.md` (E03-E09)
- Vendor docs named in `evidence.md` (E10-E13)
- https://skills.sh/api/search?q=llms&limit=30 and the raw SKILL.md files in E16-E17
- https://github.com/cyber-uni/cyber-agentkit/pull/610
- Local: `packages/buddy/skills/llms-txt/SKILL.md`, `website/astro.config.ts`
