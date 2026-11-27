import type { OptionPanicError } from './errors.js';
import type { OptionYieldToken } from './tokens.js';

/**
 * Standard Result type returned by `Option.okOr()` and `Option.okOrElse()`.
 * Compatible with functional patterns and neverthrow idioms.
 */
export type Result<T, E> = OkResult<T> | ErrResult<E>;

export interface OkResult<T> {
  readonly ok: true;
  readonly value: T;
  isOk(): true;
  isErr(): false;
  unwrap(): T;
  unwrapOr<U>(defaultValue: U): T;
}

export interface ErrResult<E> {
  readonly ok: false;
  readonly error: E;
  isOk(): false;
  isErr(): true;
  unwrap(): never;
  unwrapOr<U>(defaultValue: U): U;
}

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
  Some: (value: T) => U;
  None: () => U;
}

/**
 * Common interface shared by both `Some<T>` and `None`.
 */
export interface IOption<T> extends Iterable<T> {
  readonly _tag: 'Some' | 'None';

  isSome(): this is IOptionSome<T>;
  isNone(): this is IOptionNone<T>;
  isSomeAnd(predicate: (val: T) => boolean): boolean;
  isNoneOr(predicate: (val: T) => boolean): boolean;
  contains(val: T): boolean;

  unwrap(): T;
  expect(message: string): T;
  unwrapOr<U>(defaultValue: U): T | U;
  unwrapOrElse<U>(fn: () => U): T | U;

  map<U>(fn: (val: T) => U): IOption<U>;
  mapOr<U>(defaultValue: U, fn: (val: T) => U): U;
  mapOrElse<U>(defaultFn: () => U, fn: (val: T) => U): U;

  and<U>(optb: IOption<U>): IOption<U>;
  andThen<U>(fn: (val: T) => IOption<U>): IOption<U>;
  filter<U extends T>(predicate: (val: T) => val is U): IOption<U>;
  filter(predicate: (val: T) => boolean): IOption<T>;

  or<U>(optb: IOption<U>): IOption<T | U>;
  orElse<U>(fn: () => IOption<U>): IOption<T | U>;
  xor<U>(optb: IOption<U>): IOption<T | U>;

  zip<U>(optb: IOption<U>): IOption<[T, U]>;
  zipWith<U, R>(optb: IOption<U>, fn: (a: T, b: U) => R): IOption<R>;
  flatten<Inner>(this: IOption<IOption<Inner>>): IOption<Inner>;

  inspect(fn: (val: T) => void): this;
  tap(fn: (val: T) => void): this;

  match<U>(patterns: MatchPattern<T, U>): U;
  match<U>(onSome: (val: T) => U, onNone: () => U): U;

  toNullable(): T | null;
  toUndefined(): T | undefined;
  toJSON(): T | null;
  toString(): string;

  okOr<E>(error: E): Result<T, E>;
  okOrElse<E>(fn: () => E): Result<T, E>;

  asyncMap<U>(fn: (val: T) => Promise<U>): Promise<IOption<U>>;
  asyncAndThen<U>(fn: (val: T) => Promise<IOption<U>>): Promise<IOption<U>>;

  safeUnwrap(): Generator<OptionYieldToken, T, unknown>;
  [Symbol.iterator](): Generator<T, void, unknown>;
}

export interface IOptionSome<T> extends IOption<T> {
  readonly _tag: 'Some';
  readonly value: T;
}

export interface IOptionNone<T = never> extends IOption<T> {
  readonly _tag: 'None';
}
