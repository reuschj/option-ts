import { NoneImpl } from './none.js';
import { safeTry, safeTryAsync } from './safe-try.js';
import { SomeImpl } from './some.js';
import type { IOption } from './types.js';

// Re-export type aliases
export type Some<T> = SomeImpl<T>;
export type None<T = never> = NoneImpl<T>;
export type Option<T> = Some<T> | None<T>;

// Internal singleton for None
const rawNone = new NoneImpl<never>();

export interface NoneCallable extends NoneImpl<never> {
  <T = never>(): None<T>;
}

const noneCallable = Object.assign(function <T = never>() {
  return noneCallable as unknown as None<T>;
}, rawNone) as unknown as NoneCallable;

Object.setPrototypeOf(noneCallable, NoneImpl.prototype);

/**
 * The `None` singleton instance and callable function.
 * Represents an `Option` containing no value.
 *
 * @example
 * ```ts
 * const a: Option<number> = None;
 * const b: Option<number> = None();
 * const c: Option<number> = none();
 * ```
 */
export const None: NoneCallable = noneCallable;

/**
 * Returns the `None` singleton.
 */
export function none<T = never>(): Option<T> {
  return None as unknown as None<T>;
}

export interface SomeConstructor {
  <T>(value: T): Some<T>;
  new <T>(value: T): Some<T>;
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
 */
export function some<T>(value: T): Some<T> {
  return new SomeImpl(value);
}

/**
 * Type guard checking whether a given value is an `Option` (`Some` or `None`).
 */
export function isOption(val: unknown): val is Option<unknown> {
  return (
    val !== null &&
    (typeof val === 'object' || typeof val === 'function') &&
    '_tag' in val &&
    ((val as Record<string, unknown>)._tag === 'Some' ||
      (val as Record<string, unknown>)._tag === 'None') &&
    typeof (val as Record<string, unknown>).isSome === 'function' &&
    typeof (val as Record<string, unknown>).isNone === 'function'
  );
}

/**
 * Creates an `Option` from a nullable/optional value.
 * Returns `None` if `value` is `null` or `undefined`.
 * Otherwise returns `Some(value)`.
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
  value: T | null | undefined
): Option<NonNullable<T>> {
  return value !== null && value !== undefined
    ? some(value as NonNullable<T>)
    : none();
}

/**
 * Creates an `Option` from a value and a predicate.
 * Returns `Some(value)` if the predicate returns `true`, else `None`.
 */
export function fromPredicate<T, U extends T>(
  value: T,
  predicate: (val: T) => val is U
): Option<U>;
export function fromPredicate<T>(
  value: T,
  predicate: (val: T) => boolean
): Option<T>;
export function fromPredicate<T>(
  value: T,
  predicate: (val: T) => boolean
): Option<T> {
  return predicate(value) ? some(value) : none();
}

/**
 * Executes a function and wraps the return value in `Some`.
 * If the function throws an error, returns `None`.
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
 * If the promise rejects, returns `None`.
 */
export async function fromAsyncThrowable<T>(
  fn: () => Promise<T>
): Promise<Option<T>> {
  try {
    return some(await fn());
  } catch {
    return none();
  }
}

export type InferOptionValue<T> = T extends IOption<infer V> ? V : never;

export type InferOptionValues<T extends readonly unknown[]> = {
  [K in keyof T]: InferOptionValue<T[K]>;
};

/**
 * Combines an array of `Option`s into a single `Option` of tuple values.
 * Returns `Some([v1, v2, ...])` if all options are `Some`.
 * Returns `None` if any option is `None`.
 */
export function all<T extends readonly IOption<unknown>[]>(
  options: [...T]
): Option<InferOptionValues<T>>;
export function all<T>(options: Iterable<IOption<T>>): Option<T[]>;
export function all(options: Iterable<IOption<unknown>>): Option<unknown[]> {
  const values: unknown[] = [];
  for (const opt of options) {
    if (opt.isNone()) {
      return none();
    }
    values.push((opt as Some<unknown>).value);
  }
  return some(values);
}

/**
 * Returns the first `Some` option from an iterable of options, or `None` if all are `None`.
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
