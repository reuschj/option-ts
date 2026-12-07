import { isOption } from './guards.js';
import { none } from './none.js';
import type { Option } from './option.js';
import { SomeImpl } from './some.js';
import { NONE_YIELD_TOKEN } from './tokens.js';
import type { OptionYieldToken } from './tokens.js';

/**
 * Monadic do-notation / early-return runner mirroring Rust's `?` operator.
 * Allows unwrapping `Option`s inside a generator via `yield* opt.safeUnwrap()`.
 * If any `Option` is `None`, the generator terminates immediately and `safeTry` returns `None`.
 * If all succeed, the returned value is automatically wrapped in `Some` (unless already an `Option`).
 *
 * @param fn - Generator function yielding `safeUnwrap()` calls and returning a value or `Option`.
 * @returns `Some` wrapping the returned value (or the returned `Option`), or `None` on early exit.
 *
 * @example
 * ```ts
 * const result = safeTry(function* () {
 *   const a = yield* getOptionA().safeUnwrap();
 *   const b = yield* getOptionB(a).safeUnwrap();
 *   return a + b;
 * });
 * ```
 */
export function safeTry<T>(
  fn: () => Generator<OptionYieldToken, T | Option<T>, unknown>,
): Option<T> {
  const iterator = fn();
  while (true) {
    const state = iterator.next();
    if (state.done) {
      const result = state.value;
      if (isOption(result)) {
        return result as Option<T>;
      }
      return new SomeImpl(result);
    }
    if (state.value === NONE_YIELD_TOKEN) {
      iterator.return(undefined as unknown as T);
      return none();
    }
  }
}

/**
 * Async version of `safeTry`.
 * Allows unwrapping `Option`s inside an async generator via `yield* opt.safeUnwrap()`.
 *
 * @param fn - Async generator function yielding `safeUnwrap()` calls and returning a value or `Option`.
 * @returns A Promise resolving to `Some` wrapping the returned value (or the returned `Option`), or `None` on early exit.
 *
 * @example
 * ```ts
 * const result = await safeTryAsync(async function* () {
 *   const a = yield* (await fetchOptionA()).safeUnwrap();
 *   const b = yield* (await fetchOptionB(a)).safeUnwrap();
 *   return a + b;
 * });
 * ```
 */
export async function safeTryAsync<T>(
  fn: () => AsyncGenerator<OptionYieldToken, T | Option<T>, unknown>,
): Promise<Option<T>> {
  const iterator = fn();
  while (true) {
    const state = await iterator.next();
    if (state.done) {
      const result = state.value;
      if (isOption(result)) {
        return result as Option<T>;
      }
      return new SomeImpl(result);
    }
    if (state.value === NONE_YIELD_TOKEN) {
      await iterator.return(undefined as unknown as T);
      return none();
    }
  }
}
