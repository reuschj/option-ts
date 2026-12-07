import { describe, expect, it } from 'bun:test';
import { None, none, Option, some } from '../src/index.js';

describe('Option Utility & Static Methods', () => {
  describe('Option.fromNullable', () => {
    it('returns None for null or undefined', () => {
      expect(Option.fromNullable(null)).toBe(None);
      expect(Option.fromNullable(undefined)).toBe(None);
    });

    it('returns Some for falsy values that are not null/undefined', () => {
      expect(Option.fromNullable(0).unwrap()).toBe(0);
      expect(Option.fromNullable('').unwrap()).toBe('');
      expect(Option.fromNullable(false).unwrap()).toBe(false);
      expect(Number.isNaN(Option.fromNullable(Number.NaN).unwrap())).toBe(true);
    });

    it('returns Some for truthy values', () => {
      const obj = { id: 1 };
      expect(Option.fromNullable(obj).unwrap()).toBe(obj);
    });
  });

  describe('Option.fromPredicate', () => {
    it('returns Some if predicate is true, else None', () => {
      function isPositive(n: number): boolean {
        return n > 0;
      }
      expect(Option.fromPredicate(5, isPositive).unwrap()).toBe(5);
      expect(Option.fromPredicate(-5, isPositive)).toBe(None);
    });

    it('narrows type when given a type-guard predicate', () => {
      function isString(val: unknown): val is string {
        return typeof val === 'string';
      }
      const strOpt = Option.fromPredicate('abc' as unknown, isString);
      expect(strOpt.unwrap()).toBe('abc');
      expect(Option.fromPredicate(123 as unknown, isString)).toBe(None);
    });
  });

  describe('Option.fromThrowable', () => {
    it('returns Some if function succeeds', () => {
      const opt = Option.fromThrowable(() => JSON.parse('{"a":1}'));
      expect(opt.unwrap()).toEqual({ a: 1 });
    });

    it('returns None if function throws an Error or non-Error value', () => {
      const opt = Option.fromThrowable(() => JSON.parse('{invalid json'));
      expect(opt).toBe(None);

      const nonError = Option.fromThrowable(() => {
        throw 'string error';
      });
      expect(nonError).toBe(None);
    });
  });

  describe('Option.fromAsyncThrowable', () => {
    it('returns Some if async function succeeds', async () => {
      const opt = await Option.fromAsyncThrowable(async () => 42);
      expect(opt.unwrap()).toBe(42);
    });

    it('returns None if async function rejects', async () => {
      const opt = await Option.fromAsyncThrowable(async () => {
        throw new Error('boom');
      });
      expect(opt).toBe(None);
    });
  });

  describe('Option.all', () => {
    it('combines multiple Somes into a single tuple Option', () => {
      const combined = Option.all([some(1), some('a'), some(true)]);
      expect(combined.isSome()).toBe(true);
      expect(combined.unwrap()).toEqual([1, 'a', true]);
    });

    it('supports readonly tuples and generic Iterables like Set', () => {
      const readonlyTuple = [some(1), some('b')] as const;
      expect(Option.all(readonlyTuple).unwrap()).toEqual([1, 'b']);

      const set = new Set([some(10), some(20), some(30)]);
      expect(Option.all(set).unwrap()).toEqual([10, 20, 30]);

      const setWithNone = new Set([some(10), none<number>()]);
      expect(Option.all(setWithNone)).toBe(None);
    });

    it('returns None if any element is None', () => {
      const combined = Option.all([some(1), none(), some(true)]);
      expect(combined).toBe(None);
    });

    it('returns Some([]) for empty array', () => {
      const empty = Option.all([]);
      expect(empty.isSome()).toBe(true);
      expect(empty.unwrap()).toEqual([]);
    });
  });

  describe('Option.any', () => {
    it('returns the first Some in iterable', () => {
      const first = Option.any([none(), some(42), some(99)]);
      expect(first.unwrap()).toBe(42);

      const fromSet = Option.any(new Set([none<string>(), some('first')]));
      expect(fromSet.unwrap()).toBe('first');
    });

    it('returns None if all options are None or iterable is empty', () => {
      expect(Option.any([none(), none()])).toBe(None);
      expect(Option.any([])).toBe(None);
    });
  });

  describe('Option.isOption', () => {
    it('identifies Some and None instances', () => {
      expect(Option.isOption(some(1))).toBe(true);
      expect(Option.isOption(none())).toBe(true);
      expect(Option.isOption(None)).toBe(true);
    });

    it('returns false for primitives, null, and unrelated objects', () => {
      expect(Option.isOption(null)).toBe(false);
      expect(Option.isOption(undefined)).toBe(false);
      expect(Option.isOption(123)).toBe(false);
      expect(Option.isOption('Some')).toBe(false);
      expect(Option.isOption({ _tag: 'Some' })).toBe(false);
    });
  });
});
