import { OptionPanicError } from './errors.js';
import { NONE_YIELD_TOKEN, type OptionYieldToken } from './tokens.js';
import { createErr, type IOption, type MatchPattern, type Result } from './types.js';

export class NoneImpl<T = never> implements IOption<T> {
  readonly _tag = 'None' as const;

  isSome(): this is never {
    return false;
  }

  isNone(): this is NoneImpl<T> {
    return true;
  }

  isSomeAnd(_predicate: (val: T) => boolean): boolean {
    return false;
  }

  isNoneOr(_predicate: (val: T) => boolean): boolean {
    return true;
  }

  contains(_val: unknown): boolean {
    return false;
  }

  unwrap(): never {
    throw new OptionPanicError('called `Option.unwrap()` on a `None` value');
  }

  expect(message: string): never {
    throw new OptionPanicError(message);
  }

  unwrapOr<U>(defaultValue: U): U {
    return defaultValue;
  }

  unwrapOrElse<U>(fn: () => U): U {
    return fn();
  }

  map<U>(_fn: (val: T) => U): NoneImpl<U> {
    return this as unknown as NoneImpl<U>;
  }

  mapOr<U>(defaultValue: U, _fn: (val: T) => U): U {
    return defaultValue;
  }

  mapOrElse<U>(defaultFn: () => U, _fn: (val: T) => U): U {
    return defaultFn();
  }

  and<U>(_optb: IOption<U>): NoneImpl<U> {
    return this as unknown as NoneImpl<U>;
  }

  andThen<U>(_fn: (val: T) => IOption<U>): NoneImpl<U> {
    return this as unknown as NoneImpl<U>;
  }

  filter<U extends T>(_predicate: (val: T) => val is U): NoneImpl<U>;
  filter(_predicate: (val: T) => boolean): NoneImpl<T>;
  filter(_predicate: (val: T) => boolean): NoneImpl<T> {
    return this;
  }

  or<U>(optb: IOption<U>): IOption<T | U> {
    return optb;
  }

  orElse<U>(fn: () => IOption<U>): IOption<T | U> {
    return fn();
  }

  xor<U>(optb: IOption<U>): IOption<T | U> {
    return optb.isSome() ? optb : this;
  }

  zip<U>(_optb: IOption<U>): NoneImpl<[T, U]> {
    return this as unknown as NoneImpl<[T, U]>;
  }

  zipWith<U, R>(_optb: IOption<U>, _fn: (a: T, b: U) => R): NoneImpl<R> {
    return this as unknown as NoneImpl<R>;
  }

  flatten<Inner>(this: IOption<IOption<Inner>>): IOption<Inner> {
    return this as unknown as IOption<Inner>;
  }

  inspect(_fn: (val: T) => void): this {
    return this;
  }

  tap(_fn: (val: T) => void): this {
    return this;
  }

  match<U>(patterns: MatchPattern<T, U>): U;
  match<U>(onSome: (val: T) => U, onNone: () => U): U;
  match<U>(
    arg1: ((val: T) => U) | MatchPattern<T, U>,
    arg2?: () => U
  ): U {
    if (typeof arg1 === 'function') {
      if (typeof arg2 !== 'function') {
        throw new TypeError('Option.match() requires an onNone callback as the second argument');
      }
      return arg2();
    }
    return arg1.None();
  }

  toNullable(): null {
    return null;
  }

  toUndefined(): undefined {
    return undefined;
  }

  toJSON(): null {
    return null;
  }

  toString(): string {
    return 'None';
  }

  okOr<E>(error: E): Result<never, E> {
    return createErr(error);
  }

  okOrElse<E>(fn: () => E): Result<never, E> {
    return createErr(fn());
  }

  asyncMap<U>(_fn: (val: T) => Promise<U>): Promise<NoneImpl<U>> {
    return Promise.resolve(this as unknown as NoneImpl<U>);
  }

  asyncAndThen<U>(_fn: (val: T) => Promise<IOption<U>>): Promise<NoneImpl<U>> {
    return Promise.resolve(this as unknown as NoneImpl<U>);
  }

  *[Symbol.iterator](): Generator<never, void, unknown> {
    // None has no elements to yield
  }

  *safeUnwrap(): Generator<OptionYieldToken, T, unknown> {
    yield NONE_YIELD_TOKEN;
    throw new OptionPanicError(
      'Option.safeUnwrap() on None can only be used inside Option.safeTry() or Option.safeTryAsync()'
    );
  }
}
