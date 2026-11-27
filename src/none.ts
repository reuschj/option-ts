import { OptionPanicError } from './errors.js';
import { NONE_YIELD_TOKEN, type OptionYieldToken } from './tokens.js';
import { createErr, type IOption, type MatchPattern, type Result } from './types.js';

export class NoneImpl implements IOption<never> {
  readonly _tag = 'None' as const;

  isSome(): this is never {
    return false;
  }

  isNone(): this is NoneImpl {
    return true;
  }

  isSomeAnd(_predicate: (val: never) => boolean): boolean {
    return false;
  }

  isNoneOr(_predicate: (val: never) => boolean): boolean {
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

  map<U>(_fn: (val: never) => U): NoneImpl {
    return this;
  }

  mapOr<U>(defaultValue: U, _fn: (val: never) => U): U {
    return defaultValue;
  }

  mapOrElse<U>(defaultFn: () => U, _fn: (val: never) => U): U {
    return defaultFn();
  }

  and<U>(_optb: IOption<U>): NoneImpl {
    return this;
  }

  andThen<U>(_fn: (val: never) => IOption<U>): NoneImpl {
    return this;
  }

  filter(_predicate: (val: never) => boolean): NoneImpl {
    return this;
  }

  or<U>(optb: IOption<U>): IOption<U> {
    return optb;
  }

  orElse<U>(fn: () => IOption<U>): IOption<U> {
    return fn();
  }

  xor<U>(optb: IOption<U>): IOption<U> {
    return optb.isSome() ? optb : this;
  }

  zip<U>(_optb: IOption<U>): NoneImpl {
    return this;
  }

  zipWith<U, R>(_optb: IOption<U>, _fn: (a: never, b: U) => R): NoneImpl {
    return this;
  }

  flatten(): NoneImpl {
    return this;
  }

  inspect(_fn: (val: never) => void): this {
    return this;
  }

  tap(_fn: (val: never) => void): this {
    return this;
  }

  match<U>(patterns: MatchPattern<never, U>): U;
  match<U>(onSome: (val: never) => U, onNone: () => U): U;
  match<U>(
    arg1: ((val: never) => U) | MatchPattern<never, U>,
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

  asyncMap<U>(_fn: (val: never) => Promise<U>): Promise<NoneImpl> {
    return Promise.resolve(this);
  }

  asyncAndThen<U>(_fn: (val: never) => Promise<IOption<U>>): Promise<NoneImpl> {
    return Promise.resolve(this);
  }

  *[Symbol.iterator](): Generator<never, void, unknown> {
    // None has no elements to yield
  }

  *safeUnwrap(): Generator<OptionYieldToken, never, unknown> {
    yield NONE_YIELD_TOKEN;
    throw new OptionPanicError(
      'Option.safeUnwrap() on None can only be used inside Option.safeTry() or Option.safeTryAsync()'
    );
  }
}
