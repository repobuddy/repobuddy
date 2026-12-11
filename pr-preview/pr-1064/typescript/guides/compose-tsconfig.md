# Compose your own tsconfig

> Build a tsconfig from the @repobuddy/typescript category files with an extends array.

When [`tsconfig/monorepo`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/monorepo/) does not fit, pick one file per category and list
them in an `extends` array. This guide builds a config for a library that a bundler consumes.

`extends` arrays need TypeScript 5.0 or later.

## Steps

1. Install the package:

   ```sh
   pnpm add -D typescript @repobuddy/typescript
   ```

2. Pick the language level. [`language/buddy`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/language/#languagebuddy) targets ES2020.

3. Pick one module file. For bundler output, use
   [`modules/es2022`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/modules/#moduleses2022). For a Node.js package, use
   [`modules/buddy`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/modules/#modulesbuddy) or
   [`modules/nodenext`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/modules/#modulesnodenext).

4. Add [`interop/buddy`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/interop/#interopbuddy) so single-file transpilers can compile
   the code.

5. Pick a strictness level from [type-checking](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/type-checking/). This example uses
   `buddy-strictest`.

6. Add [`emit/buddy`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/emit/#emitbuddy) for declarations and source maps.

7. Add any extras:

   - [`language/react`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/language/#languagereact) for JSX with the automatic runtime.
   - [`modules/ui-assets`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/modules/#modulesui-assets) to import `.css` and other
     files that have declaration files.
   - [`javascript/buddy`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/javascript/) to compile and check `.js` files.
   - [`projects/composite`](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/projects/#projectscomposite) for project references.

8. Set your own `outDir`, `rootDir`, and `include`. No building block sets them.

Order matters. When two files set the same option, the later file in the array wins, and your own `compilerOptions`
win over all of them.

## Finished config

```json
{
	"extends": [
		"@repobuddy/typescript/tsconfig/language/buddy",
		"@repobuddy/typescript/tsconfig/modules/es2022",
		"@repobuddy/typescript/tsconfig/interop/buddy",
		"@repobuddy/typescript/tsconfig/type-checking/buddy-strictest",
		"@repobuddy/typescript/tsconfig/emit/buddy"
	],
	"compilerOptions": {
		"outDir": "dist",
		"rootDir": "src"
	},
	"include": ["src"]
}
```

## Verify

1. Run `pnpm exec tsc --showConfig`. Check that the output lists `"module": "es2022"`,
   `"moduleResolution": "bundler"`, `"target": "es2020"`, and `"noImplicitOverride": true`.
2. Run `pnpm exec tsc -p .`. It exits with code `0` and writes `.js`, `.d.ts`, and `.map` files to `dist/`.

## Related

- [tsconfig presets](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/)
- [Known failures](https://repobuddy.github.io/repobuddy/pr-preview/pr-1064/typescript/tsconfig/#known-failures): files that need an extra option or an older
  TypeScript.
