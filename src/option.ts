import { isOption } from './guards.js';
import { None, none } from './none.js';
import type { None as NoneAlias } from './none.js';
import { safeTry, safeTryAsync } from './safe-try.js';
import { SomeImpl } from './some.js';
import type { IOption } from './types.js';

export { isOption } from './guards.js';
export { None, none } from './none.js';
export type { NoneCallable } from './none.js';

/**
 * Type alias for a `Some` instance wrapping a value of type `T`.
 */
export type Some<T> = SomeImpl<T>;

/**
 * Discriminated union of `Some<T>` and `None<T>`.
 * Represents either a value of type `T` (`Some`) or nothing (`None`).
 */
export type Option<T> = Some<T> | NoneAlias<T>;

/**
 * Interface for the `Some` constructor function, callable with or without `new`.
 */
export interface SomeConstructor {
  /**
   * Creates a `Some` instance without `new`.
   *
   * @param value - The value to wrap in `Some`.
   * @returns A `Some<T>` instance containing `value`.
   */
  <T>(value: T): Some<T>;
  /**
   * Creates a `Some` instance with `new`.
   *
   * @param value - The value to wrap in `Some`.
   * @returns A `Some<T>` instance containing `value`.
   */
  new <T>(value: T): Some<T>;
  /** The prototype of `SomeImpl`. */
  readonly prototype: Some<unknown>;
}

function createSome<T>(value: T): Some<T> {
  return new SomeImpl(value);
}
createSome.prototype = SomeImpl.prototype;
Object.setPrototypeOf(createSome, SomeImpl);

/**
 * Creates a `Some` instance wrapping the given value.
 * Can be invoked either as a function `Some(val)` or constructor `new Some(val)`.
 *
 * @example
 * ```ts
 * const a = Some(42);
 * const b = new Some("hello");
 * const c = some(true);
 * ```
 */
export const Some = createSome as unknown as SomeConstructor;

/**
 * Functional constructor returning a `Some<T>` containing `value`.
 *
 * @param value - The value to wrap in `Some`.
 * @returns A `Some<T>` instance containing `value`.
 *
 * @example
 * ```ts
 * const a = some(42);
 * ```
 */
export function some<T>(value: T): Some<T> {
  return new SomeImpl(value);
}

/**
 * Creates an `Option` from a nullable/optional value.
 * Returns `None` if `value` is `null` or `undefined`.
 * Otherwise returns `Some(value)`.
 *
 * @param value - The value to check for `null` or `undefined`.
 * @returns `None` if nullish, otherwise `Some(NonNullable<T>)`.
 *
 * @example
 * ```ts
 * Option.fromNullable(null); // None
 * Option.fromNullable(undefined); // None
 * Option.fromNullable(0); // Some(0)
 * Option.fromNullable(""); // Some("")
 * Option.fromNullable(false); // Some(false)
 * ```
 */
export function fromNullable<T>(
  value: T | null | undefined,
): Option<NonNullable<T>> {
  return value !== null && value !== undefined
    ? some(value as NonNullable<T>)
    : none();
}

/**
 * Creates an `Option` from a value and a type-guard predicate.
 * Returns `Some(value)` if the predicate returns `true`, else `None`.
 *
 * @param value - The value to test.
 * @param predicate - Type guard predicate function.
 * @returns `Some<U>` if predicate is true, else `None`.
 *
 * @example
 * ```ts
 * const str = Option.fromPredicate(val, (x): x is string => typeof x === 'string');
 * ```
 */
export function fromPredicate<T, U extends T>(
  value: T,
  predicate: (val: T) => val is U,
): Option<U>;
/**
 * Creates an `Option` from a value and a boolean predicate.
 * Returns `Some(value)` if the predicate returns `true`, else `None`.
 *
 * @param value - The value to test.
 * @param predicate - Boolean predicate function.
 * @returns `Some<T>` if predicate is true, else `None`.
 *
 * @example
 * ```ts
 * const positive = Option.fromPredicate(5, (n) => n > 0);
 * ```
 */
export function fromPredicate<T>(
  value: T,
  predicate: (val: T) => boolean,
): Option<T>;
export function fromPredicate<T>(
  value: T,
  predicate: (val: T) => boolean,
): Option<T> {
  return predicate(value) ? some(value) : none();
}

/**
 * Executes a function and wraps the return value in `Some`.
 * If the function throws an error, catches it and returns `None`.
 *
 * @param fn - The synchronous function to execute.
 * @returns `Some(result)` on success, or `None` on thrown error.
 *
 * @example
 * ```ts
 * const parsed = Option.fromThrowable(() => JSON.parse(raw));
 * ```
 */
export function fromThrowable<T>(fn: () => T): Option<T> {
  try {
    return some(fn());
  } catch {
    return none();
  }
}

/**
 * Executes an async function and wraps the resolved value in `Some`.
 * If the promise rejects, catches the rejection and returns `None`.
 *
 * @param fn - The asynchronous function returning a Promise.
 * @returns A Promise resolving to `Some(result)` on resolution, or `None` on rejection.
 *
 * @example
 * ```ts
 * const user = await Option.fromAsyncThrowable(() => fetchUser(id));
 * ```
 */
export async function fromAsyncThrowable<T>(
  fn: () => Promise<T>,
): Promise<Option<T>> {
  try {
    return some(await fn());
  } catch {
    return none();
  }
}

/**
 * Helper type to extract the wrapped value type `T` from an `IOption<T>`.
 */
export type InferOptionValue<T> = T extends IOption<infer V> ? V : never;

/**
 * Maps a tuple of `IOption` types to a tuple of their wrapped inner value types.
 */
export type InferOptionValues<T extends readonly unknown[]> = {
  -readonly [K in keyof T]: InferOptionValue<T[K]>;
};

/**
 * Combines a fixed tuple of `Option`s into a single `Option` containing a tuple of values.
 * Returns `Some([v1, v2, ...])` if all options are `Some`.
 * Returns `None` if any option is `None`.
 *
 * @param options - Tuple of `Option` instances.
 * @returns `Some` of tuple values if all are `Some`, else `None`.
 *
 * @example
 * ```ts
 * const combined = Option.all([some(1), some('a'), some(true)]);
 * // -> Some([1, 'a', true])
 * ```
 */
export function all<T extends readonly IOption<unknown>[]>(
  options: readonly [...T],
): Option<InferOptionValues<T>>;
/**
 * Combines an iterable of `Option<T>` into a single `Option<T[]>` .
 * Returns `Some(values[])` if all options are `Some`, or `None` if any is `None`.
 *
 * @param options - Iterable collection of `Option`s.
 * @returns `Some(T[])` if all are `Some`, else `None`.
 */
export function all<T>(options: Iterable<IOption<T>>): Option<T[]>;
export function all(options: Iterable<IOption<unknown>>): Option<unknown[]> {
  const values: unknown[] = [];
  for (const opt of options) {
    if (opt.isNone()) {
      return none();
    }
    if (opt.isSome()) {
      values.push(opt.value);
    }
  }
  return some(values);
}

/**
 * Returns the first `Some` option from an iterable of options, or `None` if all are `None`.
 *
 * @param options - Iterable collection of `Option`s to search.
 * @returns The first `Some` option found, or `None` if none exist.
 *
 * @example
 * ```ts
 * const first = Option.any([none(), some(42), some(99)]);
 * // -> Some(42)
 * ```
 */
export function any<T>(options: Iterable<IOption<T>>): Option<T> {
  for (const opt of options) {
    if (opt.isSome()) {
      return opt as Option<T>;
    }
  }
  return none();
}

/**
 * The `Option` namespace providing constructors and utility combinators.
 */
export const Option = {
  Some,
  some,
  None,
  none,
  isOption,
  fromNullable,
  fromPredicate,
  fromThrowable,
  fromAsyncThrowable,
  all,
  any,
  safeTry,
  safeTryAsync,
};
