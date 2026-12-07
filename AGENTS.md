# Coding Guidelines & Agent Standards

These guidelines govern development on this repository. All contributors and AI agents must follow these rules.

## Core Principles

### 1. Function Notation
- **Prefer function declarations (`function name(...)`) for top-level, non-inline functions.**
  ```ts
  // Preferred
  export function fromNullable<T>(value: T | null | undefined): Option<NonNullable<T>> {
    ...
  }

  // Avoid top-level arrow functions assigned to const
  export const fromNullable = <T>(value: T | null | undefined): Option<NonNullable<T>> => { ... };
  ```
- **Use arrow functions only for inline callbacks and lambdas.**
  ```ts
  // Good: Inline callback
  option.map((x) => x * 2);
  ```

### 2. Variable Declarations
- **Prefer `const` over `let`.** Never use `var`.
- Only use `let` when the variable must be reassigned (e.g. accumulator state in loops).
- Biome enforces `lint/style/useConst: "error"`.

### 3. Type Safety & Type Assertions
- **Avoid `any` entirely.** Biome enforces `lint/suspicious/noExplicitAny: "error"`.
- If a value has an unknown type, use `unknown` and narrow it safely using TypeScript type guards or discriminator properties.
- Avoid loose `as` type casts. Prefer TypeScript discriminated unions, type predicates (`val is T`), and proper generics.
- Keep `strict: true` and `noEmit: true` in `tsconfig.json`.

### 4. Separate Type and Value Imports / Exports
- **Always separate type and non-type imports and exports.** Never mix `type` specifiers within the same clause.
  ```ts
  // Preferred: Separated import and export clauses
  import { some, none } from './option.js';
  import type { Option, Some, None } from './option.js';

  export { some, none } from './option.js';
  export type { Option, Some, None } from './option.js';

  // Avoid: Mixed inline type specifiers
  import { some, type Option } from './option.js';
  export { some, type Option } from './option.js';
  ```
- Biome enforces `lint/style/useImportType: { level: "error", options: { style: "separatedType" } }` and `lint/style/useExportType: { level: "error", options: { style: "separatedType" } }`.

### 5. Class Member Accessibility
- **Always specify explicit accessibility modifiers (`public`, `protected`, or `private`) on all class members** (methods, properties, constructors, parameter properties, and getters/setters).
  ```ts
  // Preferred
  export class Example {
    public readonly id: string;
    private count = 0;

    public constructor(id: string) {
      this.id = id;
    }

    public increment(): void {
      this.count += 1;
    }
  }

  // Avoid: Omitting explicit accessibility modifiers
  export class Example {
    readonly id: string;
    constructor(id: string) {
      this.id = id;
    }
    increment(): void {}
  }
  ```
- Biome enforces `lint/style/useConsistentMemberAccessibility: { level: "error", options: { accessibility: "explicit" } }`.

### 6. Code Quality & Modern TypeScript
- **Zero runtime dependencies**: This library is designed to be self-contained and ultra-lightweight.
- **Singleton `None` invariant**: All operations returning `None` must return the shared `None` singleton rather than instantiating new `NoneImpl` objects.
- **Formatting & Linting**: Follow [biome.json](file:///Users/reuschj/Dev/TS/option-ts/biome.json) (2-space indentation, single quotes, semicolons). Run `bun run check` or `bun run format`.
- **Dual module support**: Build produces compliant ESM (`.js`, `.d.ts`) and CJS (`.cjs`, `.d.cts`) verified by `@arethetypeswrong/cli`.
- **Complete JSDoc documentation**: Every public class, interface, method, function, and type alias must have descriptive JSDoc comments with `@param`, `@returns`, and usage `@example` blocks where applicable.
- **Pre-publish Validation**: All changes must pass `bun run prepublishOnly` (`check` + `typecheck` + `test` + `build` + `check:exports`).
