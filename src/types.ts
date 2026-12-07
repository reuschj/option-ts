import type { Option } from './option.js';
import type { OptionYieldToken } from './tokens.js';

/**
 * Standard Result type returned by `Option.okOr()` and `Option.okOrElse()`.
 * Compatible with functional patterns and neverthrow idioms.
 */
export type Result<T, E> = OkResult<T> | ErrResult<E>;

/**
 * Represents a successful `Result` containing a value of type `T`.
 */
export interface OkResult<T> {
  /** Discriminator property indicating success. Always `true`. */
  readonly ok: true;
  /** The contained success value. */
  readonly value: T;
  /**
   * Returns `true` since this is an `OkResult`.
   *
   * @returns Always `true`.
   */
  isOk(): true;
  /**
   * Returns `false` since this is not an `ErrResult`.
   *
   * @returns Always `false`.
   */
  isErr(): false;
  /**
   * Returns the inner value.
   *
   * @returns The contained success value.
   */
  unwrap(): T;
  /**
   * Returns the inner value, ignoring any provided fallback.
   *
   * @param defaultValue - Ignored fallback value.
   * @returns The contained success value.
   */
  unwrapOr<U>(defaultValue: U): T;
}

/**
 * Represents a failed `Result` containing an error of type `E`.
 */
export interface ErrResult<E> {
  /** Discriminator property indicating failure. Always `false`. */
  readonly ok: false;
  /** The contained error value. */
  readonly error: E;
  /**
   * Returns `false` since this is not an `OkResult`.
   *
   * @returns Always `false`.
   */
  isOk(): false;
  /**
   * Returns `true` since this is an `ErrResult`.
   *
   * @returns Always `true`.
   */
  isErr(): true;
  /**
   * Throws the inner error (wrapped in an `Error` if not already an `Error` instance).
   *
   * @throws The contained error.
   */
  unwrap(): never;
  /**
   * Returns the provided default value.
   *
   * @param defaultValue - The fallback value to return.
   * @returns The provided `defaultValue`.
   */
  unwrapOr<U>(defaultValue: U): U;
}

/**
 * Creates an `OkResult` wrapping the given value.
 *
 * @param value - The success value to wrap.
 * @returns An `OkResult` containing `value`.
 *
 * @example
 * ```ts
 * const ok = createOk(42);
 * ```
 */
export function createOk<T>(value: T): OkResult<T> {
  return {
    ok: true,
    value,
    isOk: () => true,
    isErr: () => false,
    unwrap: () => value,
    unwrapOr: () => value,
  };
}

/**
 * Creates an `ErrResult` wrapping the given error.
 *
 * @param error - The error value to wrap.
 * @returns An `ErrResult` containing `error`.
 *
 * @example
 * ```ts
 * const err = createErr('not found');
 * ```
 */
export function createErr<E>(error: E): ErrResult<E> {
  return {
    ok: false,
    error,
    isOk: () => false,
    isErr: () => true,
    unwrap: () => {
      throw error instanceof Error ? error : new Error(String(error));
    },
    unwrapOr: <U>(defaultValue: U) => defaultValue,
  };
}

/**
 * Pattern matching handler object, matching Rust `match opt { Some(x) => ..., None => ... }`.
 */
export interface MatchPattern<T, U> {
  /** Callback invoked when the Option is `Some`. */
  Some: (value: T) => U;
  /** Callback invoked when the Option is `None`. */
  None: () => U;
}

/**
 * Common interface shared by both `Some<T>` and `None`.
 */
export interface IOption<T> extends Iterable<T> {
  /** Discriminator tag identifying the variant ('Some' or 'None'). */
  readonly _tag: 'Some' | 'None';

  /**
   * Returns `true` if the option is a `Some` value.
   *
   * @returns `true` for `Some`, `false` for `None`.
   */
  isSome(): this is IOptionSome<T>;

  /**
   * Returns `true` if the option is a `None` value.
   *
   * @returns `true` for `None`, `false` for `Some`.
   */
  isNone(): this is IOptionNone<T>;

  /**
   * Returns `true` if the option is `Some` and the value inside matches the predicate.
   *
   * @param predicate - Predicate function to test the contained value.
   * @returns `true` if `Some` and predicate returns `true`, otherwise `false`.
   */
  isSomeAnd(predicate: (val: T) => boolean): boolean;

  /**
   * Returns `true` if the option is `None` or the value inside matches the predicate.
   *
   * @param predicate - Predicate function to test the contained value.
   * @returns `true` if `None` or predicate returns `true`, otherwise `false`.
   */
  isNoneOr(predicate: (val: T) => boolean): boolean;

  /**
   * Returns `true` if the option is a `Some` containing the given value (checked via `===`).
   *
   * @param val - Value to compare against the contained value.
   * @returns `true` if `Some` and strictly equal to `val`, otherwise `false`.
   */
  contains(val: T): boolean;

  /**
   * Returns the contained `Some` value.
   *
   * @returns The contained value if `Some`.
   * @throws `OptionPanicError` if the value is a `None`.
   */
  unwrap(): T;

  /**
   * Returns the contained `Some` value.
   *
   * @param message - Custom error message for the panic.
   * @returns The contained value if `Some`.
   * @throws `OptionPanicError` with `message` if the value is a `None`.
   */
  expect(message: string): T;

  /**
   * Returns the contained `Some` value or a provided fallback.
   *
   * @param defaultValue - Fallback value returned when `None`.
   * @returns The contained value or `defaultValue`.
   */
  unwrapOr<U>(defaultValue: U): T | U;

  /**
   * Returns the contained `Some` value or computes it from a closure.
   *
   * @param fn - Factory function computing the fallback value when `None`.
   * @returns The contained value or the result of `fn()`.
   */
  unwrapOrElse<U>(fn: () => U): T | U;

  /**
   * Maps an `Option<T>` to `Option<U>` by applying a function to a contained `Some` value.
   *
   * @param fn - Mapping function applied to the contained value if `Some`.
   * @returns `Some(fn(val))` if `Some`, otherwise `None`.
   */
  map<U>(fn: (val: T) => U): Option<U>;

  /**
   * Returns the provided default result (if none), or applies a function to the contained value (if any).
   *
   * @param defaultValue - Fallback value returned when `None`.
   * @param fn - Mapping function applied when `Some`.
   * @returns `fn(val)` if `Some`, otherwise `defaultValue`.
   */
  mapOr<U>(defaultValue: U, fn: (val: T) => U): U;

  /**
   * Computes a default function result (if none), or applies a function to the contained value (if any).
   *
   * @param defaultFn - Fallback function called when `None`.
   * @param fn - Mapping function applied when `Some`.
   * @returns `fn(val)` if `Some`, otherwise `defaultFn()`.
   */
  mapOrElse<U>(defaultFn: () => U, fn: (val: T) => U): U;

  /**
   * Returns `None` if the option is `None`, otherwise returns `optb`.
   *
   * @param optb - Second option to return if `this` is `Some`.
   * @returns `optb` if `Some`, otherwise `None`.
   */
  and<U>(optb: Option<U>): Option<U>;

  /**
   * Returns `None` if the option is `None`, otherwise calls `fn` with the wrapped value and returns the result.
   *
   * @param fn - Function returning the next `Option`.
   * @returns Result of `fn(val)` if `Some`, otherwise `None`.
   */
  andThen<U>(fn: (val: T) => Option<U>): Option<U>;

  /**
   * Returns `None` if the option is `None`, otherwise calls `predicate` and returns `Some` if true, or `None` if false.
   *
   * @param predicate - Type-guard predicate to test the contained value.
   * @returns `Some<U>` if predicate passes, otherwise `None`.
   */
  filter<U extends T>(predicate: (val: T) => val is U): Option<U>;
  /**
   * Returns `None` if the option is `None`, otherwise calls `predicate` and returns `Some` if true, or `None` if false.
   *
   * @param predicate - Boolean predicate to test the contained value.
   * @returns `Some<T>` if predicate passes, otherwise `None`.
   */
  filter(predicate: (val: T) => boolean): Option<T>;

  /**
   * Returns the option if it contains a value, otherwise returns `optb`.
   *
   * @param optb - Alternative option returned when `None`.
   * @returns `this` if `Some`, otherwise `optb`.
   */
  or<U>(optb: Option<U>): Option<T | U>;

  /**
   * Returns the option if it contains a value, otherwise calls `fn` and returns the result.
   *
   * @param fn - Fallback closure returning an `Option`.
   * @returns `this` if `Some`, otherwise `fn()`.
   */
  orElse<U>(fn: () => Option<U>): Option<T | U>;

  /**
   * Returns `Some` if exactly one of `this`, `optb` is `Some`, otherwise returns `None`.
   *
   * @param optb - Option to XOR against.
   * @returns The single `Some` option if exactly one is `Some`, otherwise `None`.
   */
  xor<U>(optb: Option<U>): Option<T | U>;

  /**
   * Zips `this` with another `Option`. Returns `Some([a, b])` if both are `Some`, otherwise `None`.
   *
   * @param optb - Other option to zip with.
   * @returns `Some([a, b])` if both are `Some`, otherwise `None`.
   */
  zip<U>(optb: Option<U>): Option<[T, U]>;

  /**
   * Zips `this` and another `Option` with function `fn`. Returns `Some(fn(a, b))` if both are `Some`, otherwise `None`.
   *
   * @param optb - Other option to zip with.
   * @param fn - Combining function applied when both are `Some`.
   * @returns `Some(fn(a, b))` if both are `Some`, otherwise `None`.
   */
  zipWith<U, R>(optb: Option<U>, fn: (a: T, b: U) => R): Option<R>;

  /**
   * Flattens an `Option<Option<Inner>>` into `Option<Inner>`.
   *
   * @returns The inner `Option` if `Some`, otherwise `None`.
   */
  flatten<Inner>(this: IOption<Option<Inner>>): Option<Inner>;

  /**
   * Calls the provided closure with the contained value (if `Some`), and returns `this`.
   *
   * @param fn - Side-effect callback invoked with the contained value when `Some`.
   * @returns `this` unchanged.
   */
  inspect(fn: (val: T) => void): this;

  /**
   * Alias for `inspect`. Calls the provided closure with the contained value (if `Some`), and returns `this`.
   *
   * @param fn - Side-effect callback invoked with the contained value when `Some`.
   * @returns `this` unchanged.
   */
  tap(fn: (val: T) => void): this;

  /**
   * Matches over the Option variants using an object containing handlers for `Some` and `None`.
   *
   * @param patterns - Object with `Some` and `None` handler functions.
   * @returns The value returned by the matched handler.
   */
  match<U>(patterns: MatchPattern<T, U>): U;
  /**
   * Matches over the Option variants using positional callbacks for `Some` and `None`.
   *
   * @param onSome - Callback invoked with inner value if `Some`.
   * @param onNone - Callback invoked if `None`.
   * @returns The value returned by the matched callback.
   */
  match<U>(onSome: (val: T) => U, onNone: () => U): U;

  /**
   * Converts `Some(val)` to `val` and `None` to `null`.
   *
   * @returns The contained value or `null`.
   */
  toNullable(): T | null;

  /**
   * Converts `Some(val)` to `val` and `None` to `undefined`.
   *
   * @returns The contained value or `undefined`.
   */
  toUndefined(): T | undefined;

  /**
   * Serializes the `Option` to JSON (`val` for `Some`, `null` for `None`).
   *
   * @returns The contained value or `null`.
   */
  toJSON(): T | null;

  /**
   * Returns string representation: `Some(val)` or `None`.
   *
   * @returns String representation of this `Option`.
   */
  toString(): string;

  /**
   * Transforms the `Option<T>` into a `Result<T, E>`, mapping `Some(v)` to `Ok(v)` and `None` to `Err(err)`.
   *
   * @param error - Error value used if this option is `None`.
   * @returns `OkResult<T>` if `Some`, otherwise `ErrResult<E>`.
   */
  okOr<E>(error: E): Result<T, E>;

  /**
   * Transforms the `Option<T>` into a `Result<T, E>`, mapping `Some(v)` to `Ok(v)` and `None` to `Err(fn())`.
   *
   * @param fn - Factory function producing the error value if this option is `None`.
   * @returns `OkResult<T>` if `Some`, otherwise `ErrResult<E>`.
   */
  okOrElse<E>(fn: () => E): Result<T, E>;

  /**
   * Asynchronously transforms the inner value with an async function if `Some`, otherwise returns `None`.
   *
   * @param fn - Async transformation function.
   * @returns Promise resolving to `Some(await fn(val))` if `Some`, otherwise `None`.
   */
  asyncMap<U>(fn: (val: T) => Promise<U>): Promise<Option<U>>;

  /**
   * Asynchronously chains another `Option`-returning async function if `Some`, otherwise returns `None`.
   *
   * @param fn - Async function returning an `Option`.
   * @returns Promise resolving to `await fn(val)` if `Some`, otherwise `None`.
   */
  asyncAndThen<U>(fn: (val: T) => Promise<Option<U>>): Promise<Option<U>>;

  /**
   * Unwraps the inner value within `safeTry` or `safeTryAsync` generator blocks (Rust `?` emulator).
   *
   * @yields An internal token when called on `None` to short-circuit the enclosing `safeTry`.
   * @returns The unwrapped inner value when called on `Some`.
   */
  safeUnwrap(): Generator<OptionYieldToken, T, unknown>;

  /**
   * Returns an iterator that yields one element if `Some`, and zero elements if `None`.
   *
   * @returns A generator yielding the contained value if `Some`.
   */
  [Symbol.iterator](): Generator<T, void, unknown>;
}

/**
 * Subtype of `IOption<T>` representing a `Some` variant with guaranteed presence of `value`.
 */
export interface IOptionSome<T> extends IOption<T> {
  /** Discriminator tag identifying the variant as `'Some'`. */
  readonly _tag: 'Some';
  /** The unwrapped payload value of the `Some` instance. */
  readonly value: T;
}

/**
 * Subtype of `IOption<T>` representing a `None` variant with no contained value.
 */
export interface IOptionNone<T = never> extends IOption<T> {
  /** Discriminator tag identifying the variant as `'None'`. */
  readonly _tag: 'None';
}
