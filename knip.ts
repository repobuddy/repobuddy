import type { KnipConfig } from 'knip'

/**
 * One root knip run replaces the five per-package `depcheck` tasks and their
 * `.depcheckrc.yml` files.
 *
 * knip understands the pnpm workspace natively and covers everything depcheck
 * did (unused dependencies) plus what it could not see: unused files, unused
 * exports, and *missing* dependencies. It also covers `testcases/*` and
 * `examples/*`, which had no `depcheck` script at all and were therefore never
 * checked.
 *
 * On the hazard that matters here — this repo's product *is* its exports, and
 * nothing inside the repo imports most of them — knip needs no help. It reads
 * each package's `exports` map as entry points and follows every condition
 * target back to source, including all 77 of `@repobuddy/jest`'s. Nothing below
 * suppresses an export or an export-bearing file.
 *
 * Every `entry` here names a file that is genuinely reachable but not through
 * an import graph: a CLI script run by a shell, a lint fixture, a test file
 * whose suffix this repo defines itself. Every `ignoreDependencies` entry names
 * a package referenced somewhere static analysis cannot follow — a `declare
 * module` augmentation, a string in a jest config field, a `tsconfig` extends,
 * or `importHelpers` — and says which.
 */

/**
 * Test-file suffixes this repo uses. `.spec` alone does not cover them.
 *
 * `load` is here even though no default run executes it: a `*.load.ts` file is
 * still a test file a runner picks up, just an opt-in one.
 */
const testSuffixes = '{spec,test,unit,accept,integrate,system,perf,stress,study,learning,load}'
const extensions = '{ts,tsx,cts,mts,js,jsx,cjs,mjs}'

/**
 * Matches `foo.spec.ts` and the version-pinned `nodejs.spec.node18.ts` variants
 * the jest testcases use to pin a Node release.
 */
const testEntry = [`**/*.${testSuffixes}?(.node*).${extensions}`]

const config: KnipConfig = {
	workspaces: {
		'.': {
			entry: ['scripts/*.mjs'],
		},
		'packages/biome': {
			// Lint fixtures, not modules. `check:preset` runs biome over them, and
			// they are why `react`/`@types/react` are installed in this package.
			entry: ['tests/**/*.{ts,tsx}'],
			ignoreDependencies: [
				// tsconfig.json extends ../typescript/tsconfig/monorepo by relative
				// path, which knip cannot attribute back to the package.
				'@repobuddy/typescript',
			],
		},
		'packages/buddy': {
			entry: [
				'bin/*.js',
				// src/bin.ts is not listed here: knip's tsdown plugin already infers
				// it as an entry from tsdown.config.ts's `bin` build target, so
				// repeating it here triggered knip's "redundant entry pattern" hint.
				// Shipped skill scripts. Agents invoke these through a shell, so
				// nothing in the repo imports them.
				'skills/**/scripts/*.{mjs,mts}',
				// Sources `plugin build` compiles into those scripts (mapped in plugin.json). The
				// tsdown-built entries are inferred from tsdown.config.ts; these are not.
				'src/skills/{auto-mode,check-format,permission-candidates,question-path,scan-permissions}.ts',
				...testEntry,
			],
		},
		'packages/jest': {
			entry: testEntry,
			ignoreDependencies: [
				// `declare module '@jest/expect'` in src/matchers/toSatisfies.ts —
				// a type augmentation, not an import.
				'@jest/expect',
				// Named as a string value in src/fields/moduleNameMapper.ts, which
				// jest resolves at runtime.
				'identity-obj-proxy',
			],
		},
		'packages/test': { entry: [...testEntry, '**/*.stories.tsx'] },
		'packages/typescript': { entry: testEntry },
		'packages/vitest': {
			entry: [...testEntry, '**/*.stories.tsx'],
			ignoreDependencies: [
				// Deliberately an *optional* peer: only consumers running browser
				// tests need it. src/config/browser_test_preset.ts imports it, which
				// knip reports as "referenced optional peerDependency" — that is the
				// intended arrangement here, not a defect.
				'@vitest/browser-playwright',
			],
		},
		website: {
			// Starlight loads it by the path in astro.config.ts's `routeMiddleware`, not by an import.
			entry: ['src/route-middleware.ts'],
		},
		'testcases/*': {
			// Fixture packages: the test files *are* the product. A runner executes
			// them; nothing imports them.
			entry: testEntry,
		},
		'testcases/build-ts': {
			entry: ['src/index.ts'],
			// tsconfig.tslib.json sets `importHelpers`, so tsc emits imports of it.
			ignoreDependencies: ['tslib'],
		},
		'testcases/jsdom-ts': {
			entry: testEntry,
			// The jsdom preset sets `testEnvironment: 'jsdom'`, which jest 30
			// resolves to this package from the test package's own node_modules.
			ignoreDependencies: ['jest-environment-jsdom'],
		},
		'testcases/ts-cjs': {
			entry: testEntry,
			// tsconfig.tslib.json sets `importHelpers`.
			ignoreDependencies: ['tslib'],
		},
	},
	// `check-skill-references` runs `cyber-agentkit` inside `npx -p cyber-agentkit@<version> -c`,
	// which installs the pinned version itself, so the root lists no dependency for it.
	ignoreBinaries: ['cyber-agentkit'],
	ignore: [
		// plop templates: copied into a generated package, never executed here.
		'plops/**',
		// Skill scaffold templates: an agent copies them into a consumer's repo,
		// so nothing here imports them.
		'packages/buddy/skills/*/assets/**',
		// Eval case files: copied into a throwaway repository for each run, never
		// imported here.
		'packages/buddy/skills/*/evals/**/files/**',
		// Recorded bench pilots: another repo's task-set checks, kept as a record and
		// run only in that repo.
		'.agents/aced/bench/*/pilots/**',
		// `/instruction compare` case files: copied into a throwaway repository for
		// each run, never imported here.
		'.agents/instruction-design/cases/files/**',
		// Fixtures that exist precisely because nothing imports them — they prove
		// the coverage reporters still count a non-spec source file.
		'**/not_a_spec.*',
	],
}

export default config
