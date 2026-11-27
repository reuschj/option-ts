import { NoneImpl } from './none.js';
import type { OptionYieldToken } from './tokens.js';
import { createOk, type IOption, type IOptionSome, type MatchPattern, type Result } from './types.js';

export class SomeImpl<T> implements IOption<T>, IOptionSome<T> {
  readonly _tag = 'Some' as const;

  constructor(readonly value: T) {}

  isSome(): this is SomeImpl<T> {
    return true;
  }

  isNone(): this is never {
    return false;
  }

  isSomeAnd(predicate: (val: T) => boolean): boolean {
    return Boolean(predicate(this.value));
  }

  isNoneOr(predicate: (val: T) => boolean): boolean {
    return Boolean(predicate(this.value));
  }

  contains(val: T): boolean {
    return this.value === val;
  }

  unwrap(): T {
    return this.value;
  }

  expect(_message: string): T {
    return this.value;
  }

  unwrapOr<U>(_defaultValue: U): T {
    return this.value;
  }

  unwrapOrElse<U>(_fn: () => U): T {
    return this.value;
  }

  map<U>(fn: (val: T) => U): SomeImpl<U> {
    return new SomeImpl(fn(this.value));
  }

  mapOr<U>(_defaultValue: U, fn: (val: T) => U): U {
    return fn(this.value);
  }

  mapOrElse<U>(_defaultFn: () => U, fn: (val: T) => U): U {
    return fn(this.value);
  }

  and<U>(optb: IOption<U>): IOption<U> {
    return optb;
  }

  andThen<U>(fn: (val: T) => IOption<U>): IOption<U> {
    return fn(this.value);
  }

  filter<U extends T>(predicate: (val: T) => val is U): IOption<U>;
  filter(predicate: (val: T) => boolean): IOption<T>;
  filter(predicate: (val: T) => boolean): IOption<T> {
    return predicate(this.value) ? this : new NoneImpl();
  }

  or<U>(_optb: IOption<U>): IOption<T | U> {
    return this;
  }

  orElse<U>(_fn: () => IOption<U>): IOption<T | U> {
    return this;
  }

  xor<U>(optb: IOption<U>): IOption<T | U> {
    return optb.isSome() ? new NoneImpl() : this;
  }

  zip<U>(optb: IOption<U>): IOption<[T, U]> {
    if (optb.isSome()) {
      return new SomeImpl<[T, U]>([this.value, optb.value]);
    }
    return new NoneImpl();
  }

  zipWith<U, R>(optb: IOption<U>, fn: (a: T, b: U) => R): IOption<R> {
    if (optb.isSome()) {
      return new SomeImpl(fn(this.value, optb.value));
    }
    return new NoneImpl();
  }

  flatten<Inner>(this: IOption<IOption<Inner>>): IOption<Inner> {
    const current = this as unknown as SomeImpl<unknown>;
    const inner = current.value;
    if (
      inner !== null &&
      (typeof inner === 'object' || typeof inner === 'function') &&
      '_tag' in inner &&
      ((inner as IOption<Inner>)._tag === 'Some' || (inner as IOption<Inner>)._tag === 'None')
    ) {
      return inner as IOption<Inner>;
    }
    return current as unknown as IOption<Inner>;
  }

  inspect(fn: (val: T) => void): this {
    fn(this.value);
    return this;
  }

  tap(fn: (val: T) => void): this {
    return this.inspect(fn);
  }

  match<U>(patterns: MatchPattern<T, U>): U;
  match<U>(onSome: (val: T) => U, onNone: () => U): U;
  match<U>(
    arg1: ((val: T) => U) | MatchPattern<T, U>,
    _arg2?: () => U
  ): U {
    if (typeof arg1 === 'function') {
      return arg1(this.value);
    }
    return arg1.Some(this.value);
  }

  toNullable(): T {
    return this.value;
  }

  toUndefined(): T {
    return this.value;
  }

  toJSON(): T {
    return this.value;
  }

  toString(): string {
    return `Some(${String(this.value)})`;
  }

  okOr<E>(_error: E): Result<T, E> {
    return createOk(this.value);
  }

  okOrElse<E>(_fn: () => E): Result<T, E> {
    return createOk(this.value);
  }

  async asyncMap<U>(fn: (val: T) => Promise<U>): Promise<SomeImpl<U>> {
    const res = await fn(this.value);
    return new SomeImpl(res);
  }

  async asyncAndThen<U>(fn: (val: T) => Promise<IOption<U>>): Promise<IOption<U>> {
    return await fn(this.value);
  }

  *[Symbol.iterator](): Generator<T, void, unknown> {
    yield this.value;
  }

  *safeUnwrap(): Generator<never, T, unknown> {
    return this.value;
  }
}
