# @reuschj/option-ts

A zero-dependency, type-safe implementation of Rust's `Option<T>` for TypeScript, inspired by `neverthrow`.

## Features

- **Rust Parity**: Implements `Some(T)` and `None` with methods matching `std::option::Option`.
- **Type-safe Pattern Matching**: Supports `.match({ Some: ..., None: ... })` and positional `.match(onSome, onNone)`.
- **Early Return with `safeTry`**: Monadic generator syntax mirroring Rust's `?` operator.
- **Async Combinators**: Native `.asyncMap()`, `.asyncAndThen()`, `fromAsyncThrowable()`, and `safeTryAsync()`.
- **Zero Runtime Dependencies**: Ultra-lightweight and tree-shakeable.
- **Dual Package**: Ships standard ESM (`dist/index.js`), CommonJS (`dist/index.cjs`), and TypeScript declaration files (`dist/index.d.ts`, `dist/index.d.cts`).

## Installation

```bash
bun add @reuschj/option-ts
# or
npm install @reuschj/option-ts
# or
pnpm add @reuschj/option-ts
```

## Quick Start

```typescript
import { Option, Some, None, some, none, safeTry } from '@reuschj/option-ts';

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

## API Reference

### Creation & Type Guards
- `some(val)` / `Some(val)` / `new Some(val)`: Wraps a value in `Some`.
- `none()` / `None` / `None()`: The `None` singleton instance.
- `Option.isOption(val)`: Type guard checking whether a value is an `Option`.
- `Option.fromNullable(val)`: Returns `None` if `null` or `undefined`, else `Some(val)`.
- `Option.fromPredicate(val, predicate)`: Returns `Some(val)` if predicate is true, else `None`.
- `Option.fromThrowable(fn)`: Calls `fn()`, returning `Some(result)` or `None` if an error was thrown.
- `Option.fromAsyncThrowable(fn)`: Awaits `fn()`, returning `Some(result)` or `None` if the promise rejects.
- `Option.all([a, b, ...])`: Combines multiple `Option`s into a single `Option` of tuple or array values.
- `Option.any([a, b, ...])`: Returns the first `Some`, or `None` if all are `None`.

### Checking & Extracting Values
- `opt.isSome()` / `opt.isNone()`: Type guard checks for `Some` or `None`.
- `opt.isSomeAnd(predicate)`: Returns `true` if `Some` and the contained value satisfies `predicate`.
- `opt.isNoneOr(predicate)`: Returns `true` if `None` or the contained value satisfies `predicate`.
- `opt.contains(val)`: Returns `true` if `Some` and strictly equals (`===`) `val`.
- `opt.unwrap()`: Returns inner value or throws `OptionPanicError`.
- `opt.expect(msg)`: Returns inner value or throws `OptionPanicError` with message.
- `opt.unwrapOr(default)`: Returns inner value or fallback.
- `opt.unwrapOrElse(fn)`: Returns inner value or computes fallback lazily.

### Monadic & Boolean Combinators
- `opt.map(fn)`: Transforms inner value of `Some`, preserves `None`.
- `opt.mapOr(default, fn)`: Transforms `Some`, returns fallback for `None`.
- `opt.mapOrElse(defaultFn, fn)`: Transforms `Some`, computes fallback for `None`.
- `opt.and(optb)`: Returns `optb` if `Some`, else `None`.
- `opt.andThen(fn)`: Monadic flatMap / bind.
- `opt.filter(predicate)`: Retains `Some` if predicate is met, else `None`.
- `opt.or(optb)`: Returns self if `Some`, else `optb`.
- `opt.orElse(fn)`: Returns self if `Some`, else calls `fn()`.
- `opt.xor(optb)`: Returns `Some` if exactly one is `Some`, else `None`.
- `opt.zip(optb)`: Pairs two `Option`s into `Some([a, b])` if both are `Some`.
- `opt.zipWith(optb, fn)`: Combines two `Option`s into `Some(fn(a, b))` if both are `Some`.
- `opt.flatten()`: Flattens `Option<Option<T>>` into `Option<T>`.

### Side Effects & Matching
- `opt.inspect(fn)` / `opt.tap(fn)`: Runs side effect if `Some`, returns self.
- `opt.match({ Some, None })`: Pattern match object.
- `opt.match(onSome, onNone)`: Positional pattern match.

### Early Return & Async Support
- `safeTry(function* () { ... })` / `Option.safeTry(...)`: Synchronous generator early-return runner.
- `safeTryAsync(async function* () { ... })` / `Option.safeTryAsync(...)`: Async early-return syntax.
- `opt.safeUnwrap()`: Unwraps inside `safeTry` / `safeTryAsync` generators (Rust `?` operator).
- `opt.asyncMap(async (v) => ...)`: Asynchronously maps `Some`.
- `opt.asyncAndThen(async (v) => ...)`: Asynchronous flatMap.

### Interop
- `opt.toNullable()`: Returns `T | null`.
- `opt.toUndefined()`: Returns `T | undefined`.
- `opt.toJSON()`: Serializes `Some(v)` as `v` and `None` as `null`.
- `opt.toString()`: Returns `'Some(<value>)'` or `'None'`.
- `[...opt]`: Implements `Iterable` (yields 1 element for `Some`, 0 for `None`).
- `opt.okOr(err)` / `opt.okOrElse(fn)`: Converts `Option<T>` to `Result<T, E>`.

## License

MIT
