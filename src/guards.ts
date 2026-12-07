import type { Option } from './option.js';

/**
 * Type guard checking whether a given value is an `Option` (`Some` or `None`).
 *
 * @param val - The unknown value to check.
 * @returns `true` if `val` is a valid `Option` instance, `false` otherwise.
 *
 * @example
 * ```ts
 * if (Option.isOption(input)) {
 *   console.log(input.isSome());
 * }
 * ```
 */
export function isOption(val: unknown): val is Option<unknown> {
  if (val === null || (typeof val !== 'object' && typeof val !== 'function')) {
    return false;
  }
  const candidate = val as {
    _tag?: unknown;
    isSome?: unknown;
    isNone?: unknown;
  };
  return (
    (candidate._tag === 'Some' || candidate._tag === 'None') &&
    typeof candidate.isSome === 'function' &&
    typeof candidate.isNone === 'function'
  );
}
