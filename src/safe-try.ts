import type { Option } from './option.js';
import { isOption, none, some } from './option.js';
import { NONE_YIELD_TOKEN, type OptionYieldToken } from './tokens.js';

/**
 * Monadic do-notation / early-return runner mirroring Rust's `?` operator.
 * Allows unwrapping `Option`s inside a generator via `yield* opt.safeUnwrap()`.
 * If any `Option` is `None`, the generator terminates immediately and `safeTry` returns `None`.
 * If all succeed, the returned value is automatically wrapped in `Some` (unless already an `Option`).
 *
 * @example
 * ```ts
 * const result = Option.safeTry(function* () {
 *   const a = yield* getOptionA().safeUnwrap();
 *   const b = yield* getOptionB(a).safeUnwrap();
 *   return a + b;
 * });
 * ```
 */
export function safeTry<T>(
  fn: () => Generator<OptionYieldToken, T | Option<T>, unknown>
): Option<T> {
  const iterator = fn();
  let state = iterator.next();
  while (!state.done) {
    if (state.value === NONE_YIELD_TOKEN) {
      iterator.return(undefined as unknown as T);
      return none();
    }
    state = iterator.next();
  }
  const result = state.value;
  if (isOption(result)) {
    return result as Option<T>;
  }
  return some(result as T);
}

/**
 * Async version of `safeTry`.
 *
 * @example
 * ```ts
 * const result = await Option.safeTryAsync(async function* () {
 *   const a = yield* (await fetchOptionA()).safeUnwrap();
 *   const b = yield* (await fetchOptionB(a)).safeUnwrap();
 *   return a + b;
 * });
 * ```
 */
export async function safeTryAsync<T>(
  fn: () => AsyncGenerator<OptionYieldToken, T | Option<T>, unknown>
): Promise<Option<T>> {
  const iterator = fn();
  let state = await iterator.next();
  while (!state.done) {
    if (state.value === NONE_YIELD_TOKEN) {
      await iterator.return(undefined as unknown as T);
      return none();
    }
    state = await iterator.next();
  }
  const result = state.value;
  if (isOption(result)) {
    return result as Option<T>;
  }
  return some(result as T);
}
