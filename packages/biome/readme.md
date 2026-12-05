# @repobuddy/biome

[![NPM version][npm-image]][npm-url]
[![NPM downloads][downloads-image]][downloads-url]

Repository buddy for [biome].

## Install

```sh
npm install -D @repobuddy/biome

yarn add -D @repobuddy/biome

pnpm add -D @repobuddy/biome
```

## Usage

Using [@repobuddy/biome] provided recommended config:

```jsonc
// biome.json
{
  "extends": ["@repobuddy/biome"],
  // ...
}
```

The recommended config is customized for people or teams that are proficient.

i.e., you know what you are doing. The tools try to help but get out of your way.

### `performant.jsonc`

If performance is a top priority for your project,
some typical linting rules will hold you back.

This `performant` will have those rules disabled for you.

```jsonc
// biome.json
{
  "extends": ["@repobuddy/biome/performant"],
  // ...
}
```

## Known issue

### `changeset version` fails with pnpm

`@changesets/cli` formats the `CHANGELOG.md` and `package.json` it writes. When the repository has a `biome.json` or `biome.jsonc`, it runs `pnpm exec @biomejs/biome format ...`. Under pnpm that fails, because `@biomejs/biome` is a package name and the binary is `biome`:

```text
Error: The command `pnpm exec @biomejs/biome format --write --no-errors-on-unmatched .../CHANGELOG.md` exited with a non-zero status (1)
```

A release workflow that runs `changeset version` stops there. The bug is in `@changesets/format`, tracked as [changesets/format#56](https://github.com/changesets/format/issues/56). A preset cannot fix it, so turn the formatting off in `.changeset/config.json` until it is fixed:

```jsonc
// .changeset/config.json
{
  "format": false,
  // ...
}
```

Nothing is lost for Markdown, because both presets exclude `*.md` from Biome. Run `biome format --write` on `package.json` yourself if you want the version bump formatted.

[@repobuddy/biome]: https://www.npmjs.com/package/@repobuddy/biome
[biome]: https://biomejs.dev
[downloads-image]: https://img.shields.io/npm/dm/@repobuddy/biome.svg?style=flat
[downloads-url]: https://npmjs.org/package/@repobuddy/biome
[npm-image]: https://img.shields.io/npm/v/@repobuddy/biome.svg?style=flat
[npm-url]: https://npmjs.org/package/@repobuddy/biome
