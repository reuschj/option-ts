# nevernone

A zero-dependency, type-safe implementation of Rust's `Option<T>` for TypeScript, inspired by `neverthrow`.

## Features

- **Rust Parity**: Implements `Some(T)` and `None` with methods matching `std::option::Option`.
- **Type-safe Pattern Matching**: Supports `.match({ Some: ..., None: ... })` and positional `.match(onSome, onNone)`.
- **Early Return with `safeTry`**: Monadic generator syntax mirroring Rust's `?` operator.
- **Async Combinators**: Native `.asyncMap()` and `.asyncAndThen()`.
- **Zero Runtime Dependencies**: Ultra-lightweight and tree-shakeable.
- **Dual Package**: Ships standard ESM (`dist/index.js`), CommonJS (`dist/index.cjs`), and TypeScript types (`dist/index.d.ts`).

## Installation

```bash
bun add nevernone
# or
npm install nevernone
# or
pnpm add nevernone
```

## Quick Start

```typescript
import { Option, Some, None, some, none, safeTry } from 'nevernone';

// Creating options
const value = some(42);
const empty = none();

// Using Some and None directly
const s = Some('hello');
const n = None;

// Safe transformation
const doubled = value.map((n) => n * 2).unwrapOr(0);

// Pattern matching
const message = value.match({
  Some: (v) => `Found value: ${v}`,
  None: () => 'Nothing found',
});

// Early return with generator syntax (like Rust ?)
const total = safeTry(function* () {
  const a = yield* some(10).safeUnwrap();
  const b = yield* some(20).safeUnwrap();
  return a + b;
});
// total -> Some(30)
```

## License

MIT
