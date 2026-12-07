import { OptionPanicError } from './errors.js';
import type { Option } from './option.js';
import { NONE_YIELD_TOKEN } from './tokens.js';
import type { OptionYieldToken } from './tokens.js';
import { createErr } from './types.js';
import type { IOption, MatchPattern, Result } from './types.js';

/**
 * Concrete implementation of the `None` variant of `Option<T>`.
 * Represents an empty `Option` with no contained value.
 */
export class NoneImpl<T = never> implements IOption<T> {
  /** Discriminator property identifying this variant as `None`. */
  public readonly _tag = 'None' as const;

  /**
   * Returns `false` since this instance is `None`.
   *
   * @returns Always `false`.
   */
  public isSome(): this is never {
    return false;
  }

  /**
   * Returns `true` since this instance is `None`.
   *
   * @returns Always `true`.
   */
  public isNone(): this is NoneImpl<T> {
    return true;
  }

  /**
   * Returns `false` since `None` has no contained value to test.
   *
   * @param _predicate - Ignored predicate.
   * @returns Always `false`.
   */
  public isSomeAnd(_predicate: (val: T) => boolean): boolean {
    return false;
  }

  /**
   * Returns `true` since this option is `None`.
   *
   * @param _predicate - Ignored predicate.
   * @returns Always `true`.
   */
  public isNoneOr(_predicate: (val: T) => boolean): boolean {
    return true;
  }

  /**
   * Returns `false` since `None` never contains any value.
   *
   * @param _val - Ignored value.
   * @returns Always `false`.
   */
  public contains(_val: unknown): boolean {
    return false;
  }

  /**
   * Panics with an {@link OptionPanicError} because `unwrap` was called on `None`.
   *
   * @throws {@link OptionPanicError} always.
   */
  public unwrap(): never {
    throw new OptionPanicError('called `Option.unwrap()` on a `None` value');
  }

  /**
   * Panics with an {@link OptionPanicError} with a custom message.
   *
   * @param message - Custom panic error message.
   * @throws {@link OptionPanicError} always.
   */
  public expect(message: string): never {
    throw new OptionPanicError(message);
  }

  /**
   * Returns the fallback `defaultValue`.
   *
   * @param defaultValue - The default value to return.
   * @returns The provided `defaultValue`.
   */
  public unwrapOr<U>(defaultValue: U): U {
    return defaultValue;
  }

  /**
   * Computes and returns the fallback value by calling `fn`.
   *
   * @param fn - Factory function computing the fallback.
   * @returns The value returned by `fn()`.
   */
  public unwrapOrElse<U>(fn: () => U): U {
    return fn();
  }

  /**
   * Returns `this` typed as `NoneImpl<U>` without applying `_fn`.
   *
   * @param _fn - Ignored mapping function.
   * @returns This `None` instance typed as `NoneImpl<U>`.
   */
  public map<U>(_fn: (val: T) => U): NoneImpl<U> {
    return this as unknown as NoneImpl<U>;
  }

  /**
   * Returns the provided `defaultValue`.
   *
   * @param defaultValue - The default value to return.
   * @param _fn - Ignored mapping function.
   * @returns The provided `defaultValue`.
   */
  public mapOr<U>(defaultValue: U, _fn: (val: T) => U): U {
    return defaultValue;
  }

  /**
   * Calls `defaultFn` to compute a fallback return value.
   *
   * @param defaultFn - Generator for default value.
   * @param _fn - Ignored mapping function.
   * @returns The value returned by `defaultFn()`.
   */
  public mapOrElse<U>(defaultFn: () => U, _fn: (val: T) => U): U {
    return defaultFn();
  }

  /**
   * Returns `this` since the first option is `None`.
   *
   * @param _optb - Ignored second option.
   * @returns This `None` instance typed as `NoneImpl<U>`.
   */
  public and<U>(_optb: Option<U>): NoneImpl<U> {
    return this as unknown as NoneImpl<U>;
  }

  /**
   * Returns `this` without calling `_fn` since this option is `None`.
   *
   * @param _fn - Ignored chaining function.
   * @returns This `None` instance typed as `NoneImpl<U>`.
   */
  public andThen<U>(_fn: (val: T) => Option<U>): NoneImpl<U> {
    return this as unknown as NoneImpl<U>;
  }

  /**
   * Returns `this` since this option is `None`.
   *
   * @param _predicate - Ignored predicate.
   * @returns This `None` instance typed as `NoneImpl<U>`.
   */
  public filter<U extends T>(_predicate: (val: T) => val is U): NoneImpl<U>;
  /**
   * Returns `this` since this option is `None`.
   *
   * @param _predicate - Ignored predicate.
   * @returns This `None` instance typed as `NoneImpl<T>`.
   */
  public filter(_predicate: (val: T) => boolean): NoneImpl<T>;
  public filter(_predicate: (val: T) => boolean): NoneImpl<T> {
    return this;
  }

  /**
   * Returns `optb` since this option is `None`.
   *
   * @param optb - Alternative option to return.
   * @returns `optb`.
   */
  public or<U>(optb: Option<U>): Option<T | U> {
    return optb;
  }

  /**
   * Computes and returns fallback option by calling `fn`.
   *
   * @param fn - Fallback function returning an option.
   * @returns The option returned by `fn()`.
   */
  public orElse<U>(fn: () => Option<U>): Option<T | U> {
    return fn();
  }

  /**
   * Returns `optb` if `optb` is `Some`, or `this` if `optb` is `None`.
   *
   * @param optb - The second option.
   * @returns `optb` if it is `Some`, otherwise `this`.
   */
  public xor<U>(optb: Option<U>): Option<T | U> {
    return optb.isSome() ? optb : this;
  }

  /**
   * Returns `this` since `None` paired with any option is `None`.
   *
   * @param _optb - Ignored option.
   * @returns This `None` instance typed as `NoneImpl<[T, U]>`.
   */
  public zip<U>(_optb: Option<U>): NoneImpl<[T, U]> {
    return this as unknown as NoneImpl<[T, U]>;
  }

  /**
   * Returns `this` since `None` combined with any option is `None`.
   *
   * @param _optb - Ignored option.
   * @param _fn - Ignored combining function.
   * @returns This `None` instance typed as `NoneImpl<R>`.
   */
  public zipWith<U, R>(_optb: Option<U>, _fn: (a: T, b: U) => R): NoneImpl<R> {
    return this as unknown as NoneImpl<R>;
  }

  /**
   * Returns `this` since flattening `None` is `None`.
   *
   * @returns This `None` instance typed as `NoneImpl<Inner>`.
   */
  public flatten<Inner>(this: IOption<Option<Inner>>): NoneImpl<Inner> {
    return this as unknown as NoneImpl<Inner>;
  }

  /**
   * Returns `this` without invoking `_fn` since this option is `None`.
   *
   * @param _fn - Ignored side-effect function.
   * @returns `this` unchanged.
   */
  public inspect(_fn: (val: T) => void): this {
    return this;
  }

  /**
   * Alias for `inspect`. Returns `this` without invoking `_fn`.
   *
   * @param _fn - Ignored side-effect function.
   * @returns `this` unchanged.
   */
  public tap(_fn: (val: T) => void): this {
    return this;
  }

  /**
   * Pattern matches using an object. Calls `patterns.None()`.
   *
   * @param patterns - Pattern matching handlers.
   * @returns The value returned by `patterns.None()`.
   */
  public match<U>(patterns: MatchPattern<T, U>): U;
  /**
   * Pattern matches with positional callbacks. Calls `onNone()`.
   *
   * @param onSome - Ignored `Some` callback.
   * @param onNone - Callback invoked for `None`.
   * @returns The value returned by `onNone()`.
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
      return arg2();
    }
    return arg1.None();
  }

  /**
   * Returns `null`.
   *
   * @returns `null`.
   */
  public toNullable(): null {
    return null;
  }

  /**
   * Returns `undefined`.
   *
   * @returns `undefined`.
   */
  public toUndefined(): undefined {
    return undefined;
  }

  /**
   * Returns `null` for JSON serialization.
   *
   * @returns `null`.
   */
  public toJSON(): null {
    return null;
  }

  /**
   * Returns `'None'`.
   *
   * @returns The string `'None'`.
   */
  public toString(): string {
    return 'None';
  }

  /**
   * Converts into an `ErrResult` containing `error`.
   *
   * @param error - The error to wrap.
   * @returns An `ErrResult` wrapping `error`.
   */
  public okOr<E>(error: E): Result<never, E> {
    return createErr(error);
  }

  /**
   * Converts into an `ErrResult` containing the result of calling `fn()`.
   *
   * @param fn - Factory function computing the error.
   * @returns An `ErrResult` wrapping the result of `fn()`.
   */
  public okOrElse<E>(fn: () => E): Result<never, E> {
    return createErr(fn());
  }

  /**
   * Returns a resolved promise of `this` without calling `_fn`.
   *
   * @param _fn - Ignored async mapping function.
   * @returns A resolved Promise of this `None` instance.
   */
  public asyncMap<U>(_fn: (val: T) => Promise<U>): Promise<NoneImpl<U>> {
    return Promise.resolve(this as unknown as NoneImpl<U>);
  }

  /**
   * Returns a resolved promise of `this` without calling `_fn`.
   *
   * @param _fn - Ignored async chaining function.
   * @returns A resolved Promise of this `None` instance.
   */
  public asyncAndThen<U>(
    _fn: (val: T) => Promise<Option<U>>,
  ): Promise<NoneImpl<U>> {
    return Promise.resolve(this as unknown as NoneImpl<U>);
  }

  /**
   * Returns a generator that yields zero elements.
   *
   * @returns An empty generator.
   */
  public *[Symbol.iterator](): Generator<never, void, unknown> {
    // None has no elements to yield
  }

  /**
   * Yields {@link NONE_YIELD_TOKEN} to signal early short-circuit inside `safeTry`/`safeTryAsync`.
   * Throws {@link OptionPanicError} if consumed outside a `safeTry` block.
   *
   * @yields {@link NONE_YIELD_TOKEN} to trigger short-circuiting.
   * @throws {@link OptionPanicError} if resumed past the yield outside `safeTry`.
   */
  public *safeUnwrap(): Generator<OptionYieldToken, T, unknown> {
    yield NONE_YIELD_TOKEN;
    throw new OptionPanicError(
      'Option.safeUnwrap() on None can only be used inside Option.safeTry() or Option.safeTryAsync()',
    );
  }
}

/**
 * Type alias for a `None` instance representing the absence of a value.
 */
export type None<T = never> = NoneImpl<T>;

// Internal singleton for None
const rawNone = new NoneImpl<never>();

/**
 * Interface describing the callable `None` singleton object.
 */
export interface NoneCallable extends NoneImpl<never> {
  /**
   * Returns the `None` singleton instance typed as `None<T>`.
   *
   * @typeParam T - Phantom value type of the empty `Option`.
   * @returns The `None` singleton typed as `None<T>`.
   */
  <T = never>(): None<T>;
}

function getNone<T = never>(): None<T> {
  return noneCallable as unknown as None<T>;
}

const noneCallable = Object.assign(getNone, rawNone) as unknown as NoneCallable;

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
 * Functional constructor returning the `None` singleton.
 *
 * @typeParam T - The phantom type of the empty `Option`.
 * @returns The `None` singleton typed as `Option<T>`.
 *
 * @example
 * ```ts
 * const empty = none<number>();
 * ```
 */
export function none<T = never>(): Option<T> {
  return None as unknown as None<T>;
}
