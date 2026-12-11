# API

> Every export of @repobuddy/test.

All exports come from the package root:

```ts
import { installOrder, isRunningInTest, order } from '@repobuddy/test'
```

| Export | Kind | Purpose | Page |
| --- | --- | --- | --- |
| `installOrder(expect)` | function | Adds `expect.order` to a runner's `expect` | [installOrder](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/install-order/) |
| `order` | value | The `OrderApi` that `installOrder` attaches | [installOrder](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/install-order/#order) |
| `isRunningInTest()` | function | Whether the code runs under a test runner | [isRunningInTest](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/is-running-in-test/) |
| `AssertOrder` | class | Re-exported from `assertron` | [Types](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/types/#assertorder) |
| `InvalidOrder` | class | Re-exported from `assertron` | [Types](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/types/#invalidorder) |
| `OrderApi` | type | `{ plan(steps?: number): AssertOrder }` | [Types](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/types/#orderapi) |
| `ExpectWithOrder` | type | `{ order: OrderApi }` | [Types](https://repobuddy.github.io/repobuddy/pr-preview/pr-1071/test/api/types/#expectwithorder) |
