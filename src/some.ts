import { isOption } from './guards.js';
import { none } from './none.js';
import type { Option } from './option.js';
import { createOk } from './types.js';
import type { IOption, IOptionSome, MatchPattern, Result } from './types.js';

/**
 * Concrete implementation of the `Some` variant of `Option<T>`.
 * Wraps a non-empty value of type `T`.
 */
export class SomeImpl<T> implements IOption<T>, IOptionSome<T> {
  /** Discriminator property identifying this variant as `Some`. */
  public readonly _tag = 'Some' as const;

  /**
   * Constructs a new `SomeImpl` holding the given value.
   *
   * @param value - The value to store.
   */
  public constructor(public readonly value: T) {}

  /**
   * Returns `true` since this instance is `Some`.
   *
   * @returns Always `true`.
   */
  public isSome(): this is SomeImpl<T> {
    return true;
  }

  /**
   * Returns `false` since this instance is not `None`.
   *
   * @returns Always `false`.
   */
  public isNone(): this is never {
    return false;
  }

  /**
   * Returns `true` if the contained value matches the given predicate.
   *
   * @param predicate - Function to test the contained value.
   * @returns `true` if the predicate returns truthy, otherwise `false`.
   */
  public isSomeAnd(predicate: (val: T) => boolean): boolean {
    return Boolean(predicate(this.value));
  }

  /**
   * Returns `true` if the contained value matches the given predicate.
   *
   * @param predicate - Function to test the contained value.
   * @returns `true` if the predicate returns truthy, otherwise `false`.
   */
  public isNoneOr(predicate: (val: T) => boolean): boolean {
    return Boolean(predicate(this.value));
  }

  /**
   * Checks whether the contained value is strictly equal (`===`) to `val`.
   *
   * @param val - Value to compare against.
   * @returns `true` if `this.value === val`, otherwise `false`.
   */
  public contains(val: T): boolean {
    return this.value === val;
  }

  /**
   * Returns the contained value.
   *
   * @returns The contained value.
   */
  public unwrap(): T {
    return this.value;
  }

  /**
   * Returns the contained value, ignoring the panic message.
   *
   * @param _message - Ignored panic message.
   * @returns The contained value.
   */
  public expect(_message: string): T {
    return this.value;
  }

  /**
   * Returns the contained value, ignoring the fallback.
   *
   * @param _defaultValue - Ignored fallback value.
   * @returns The contained value.
   */
  public unwrapOr<U>(_defaultValue: U): T {
    return this.value;
  }

  /**
   * Returns the contained value without executing the fallback function.
   *
   * @param _fn - Ignored fallback function.
   * @returns The contained value.
   */
  public unwrapOrElse<U>(_fn: () => U): T {
    return this.value;
  }

  /**
   * Maps a `Some<T>` to `Some<U>` by applying a transformation function to the contained value.
   *
   * @param fn - Transformation function.
   * @returns A new `Some` wrapping `fn(this.value)`.
   */
  public map<U>(fn: (val: T) => U): SomeImpl<U> {
    return new SomeImpl(fn(this.value));
  }

  /**
   * Applies a transformation function to the contained value, ignoring the default.
   *
   * @param _defaultValue - Ignored default value.
   * @param fn - Transformation function applied to the value.
   * @returns The result of `fn(this.value)`.
   */
  public mapOr<U>(_defaultValue: U, fn: (val: T) => U): U {
    return fn(this.value);
  }

  /**
   * Applies a transformation function to the contained value without computing the default.
   *
   * @param _defaultFn - Ignored default generator function.
   * @param fn - Transformation function applied to the value.
   * @returns The result of `fn(this.value)`.
   */
  public mapOrElse<U>(_defaultFn: () => U, fn: (val: T) => U): U {
    return fn(this.value);
  }

  /**
   * Returns `optb` since this option is `Some`.
   *
   * @param optb - The second option.
   * @returns `optb`.
   */
  public and<U>(optb: Option<U>): Option<U> {
    return optb;
  }

  /**
   * Calls `fn` with the contained value and returns the resulting `Option`.
   *
   * @param fn - Function returning an `Option`.
   * @returns The `Option` returned by `fn(this.value)`.
   */
  public andThen<U>(fn: (val: T) => Option<U>): Option<U> {
    return fn(this.value);
  }

  /**
   * Returns `this` if the predicate evaluates to `true`, otherwise returns `None`.
   *
   * @param predicate - Type guard predicate.
   * @returns `this` narrowed to `Option<U>` if predicate returns `true`, otherwise `None`.
   */
  public filter<U extends T>(predicate: (val: T) => val is U): Option<U>;
  /**
   * Returns `this` if the predicate evaluates to `true`, otherwise returns `None`.
   *
   * @param predicate - Boolean predicate.
   * @returns `this` if predicate returns `true`, otherwise `None`.
   */
  public filter(predicate: (val: T) => boolean): Option<T>;
  public filter(predicate: (val: T) => boolean): Option<T> {
    return predicate(this.value) ? this : none<T>();
  }

  /**
   * Returns `this` since this option is `Some`.
   *
   * @param _optb - Ignored alternative option.
   * @returns `this`.
   */
  public or<U>(_optb: Option<U>): Option<T | U> {
    return this;
  }

  /**
   * Returns `this` without calling `fn` since this option is `Some`.
   *
   * @param _fn - Ignored fallback closure.
   * @returns `this`.
   */
  public orElse<U>(_fn: () => Option<U>): Option<T | U> {
    return this;
  }

  /**
   * Returns `None` if `optb` is `Some`, or `this` if `optb` is `None`.
   *
   * @param optb - The option to XOR with.
   * @returns `None` if `optb` is `Some`, otherwise `this`.
   */
  public xor<U>(optb: Option<U>): Option<T | U> {
    return optb.isSome() ? none<T | U>() : this;
  }

  /**
   * Pairs `this` with `optb`. Returns `Some([this.value, optb.value])` if `optb` is `Some`, otherwise `None`.
   *
   * @param optb - The other option to pair with.
   * @returns `Some([this.value, optb.value])` if `optb` is `Some`, otherwise `None`.
   */
  public zip<U>(optb: Option<U>): Option<[T, U]> {
    if (optb.isSome()) {
      return new SomeImpl<[T, U]>([this.value, optb.value]);
    }
    return none<[T, U]>();
  }

  /**
   * Combines `this` and `optb` with function `fn`. Returns `Some(fn(a, b))` if `optb` is `Some`, otherwise `None`.
   *
   * @param optb - The other option to combine.
   * @param fn - Function to merge values.
   * @returns `Some(fn(this.value, optb.value))` if `optb` is `Some`, otherwise `None`.
   */
  public zipWith<U, R>(optb: Option<U>, fn: (a: T, b: U) => R): Option<R> {
    if (optb.isSome()) {
      return new SomeImpl(fn(this.value, optb.value));
    }
    return none<R>();
  }

  /**
   * Flattens nested `Option`s into a single `Option`.
   *
   * @returns The inner `Option` if valid, otherwise `this`.
   */
  public flatten<Inner>(this: IOption<Option<Inner>>): Option<Inner> {
    const current = this as unknown as SomeImpl<unknown>;
    const inner = current.value;
    if (isOption(inner)) {
      return inner as Option<Inner>;
    }
    return current as unknown as Option<Inner>;
  }

  /**
   * Calls `fn` with the contained value and returns `this`.
   *
   * @param fn - Side-effect callback.
   * @returns `this` unchanged.
   */
  public inspect(fn: (val: T) => void): this {
    fn(this.value);
    return this;
  }

  /**
   * Alias for `inspect`. Calls `fn` with the contained value and returns `this`.
   *
   * @param fn - Side-effect callback.
   * @returns `this` unchanged.
   */
  public tap(fn: (val: T) => void): this {
    return this.inspect(fn);
  }

  /**
   * Pattern matches with an object containing handlers for `Some` and `None`.
   *
   * @param patterns - Pattern matching object with `Some` and `None` methods.
   * @returns The value returned by `patterns.Some(this.value)`.
   */
  public match<U>(patterns: MatchPattern<T, U>): U;
  /**
   * Pattern matches with positional callbacks. Calls `onSome(this.value)`.
   *
   * @param onSome - Callback invoked with the contained value.
   * @param onNone - Callback for `None` variant (ignored).
   * @returns The value returned by `onSome(this.value)`.
   * @throws `TypeError` if `onSome` is a function and `onNone` is not a function.
   */
  public match<U>(onSome: (val: T) => U, onNone: () => U): U;
  public match<U>(
    arg1: ((val: T) => U) | MatchPattern<T, U>,
    arg2?: () => U,
  ): U {
    if (typeof arg1 === 'function') {
      if (typeof arg2 !== 'function') {
        throw new TypeError(
          'Option.match() requires an onNone callback as the second argument',
        );
      }
      return arg1(this.value);
    }
    return arg1.Some(this.value);
  }

  /**
   * Returns the contained value.
   *
   * @returns The contained value.
   */
  public toNullable(): T {
    return this.value;
  }

  /**
   * Returns the contained value.
   *
   * @returns The contained value.
   */
  public toUndefined(): T {
    return this.value;
  }

  /**
   * Serializes the contained value for JSON stringification.
   *
   * @returns The contained value.
   */
  public toJSON(): T {
    return this.value;
  }

  /**
   * Returns `Some(<value>)`.
   *
   * @returns String representation of this `Some`.
   */
  public toString(): string {
    return `Some(${String(this.value)})`;
  }

  /**
   * Transforms into an `OkResult` containing the value.
   *
   * @param _error - Ignored error value.
   * @returns An `OkResult` containing the contained value.
   */
  public okOr<E>(_error: E): Result<T, E> {
    return createOk(this.value);
  }

  /**
   * Transforms into an `OkResult` containing the value.
   *
   * @param _fn - Ignored error generator function.
   * @returns An `OkResult` containing the contained value.
   */
  public okOrElse<E>(_fn: () => E): Result<T, E> {
    return createOk(this.value);
  }

  /**
   * Asynchronously applies a mapping function to the contained value.
   *
   * @param fn - Async transformation function.
   * @returns Promise resolving to a new `Some` wrapping `await fn(this.value)`.
   */
  public async asyncMap<U>(fn: (val: T) => Promise<U>): Promise<SomeImpl<U>> {
    const res = await fn(this.value);
    return new SomeImpl(res);
  }

  /**
   * Asynchronously chains another `Option`-returning async function.
   *
   * @param fn - Async function returning an `Option`.
   * @returns Promise resolving to the `Option` returned by `fn(this.value)`.
   */
  public async asyncAndThen<U>(
    fn: (val: T) => Promise<Option<U>>,
  ): Promise<Option<U>> {
    return await fn(this.value);
  }

  /**
   * Returns a generator yielding the single contained value.
   *
   * @returns A generator yielding `this.value`.
   */
  public *[Symbol.iterator](): Generator<T, void, unknown> {
    yield this.value;
  }

  /**
   * Unwraps the value within `Option.safeTry` or `Option.safeTryAsync`.
   *
   * @returns The contained value.
   */
  public *safeUnwrap(): Generator<never, T, unknown> {
    return this.value;
  }
}
