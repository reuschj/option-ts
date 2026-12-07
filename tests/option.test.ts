import { describe, expect, it } from 'bun:test';
import {
  None,
  none,
  Option,
  OptionPanicError,
  Some,
  some,
} from '../src/index.js';
import type { OptionType } from '../src/index.js';

describe('Option Constructors & Identity', () => {
  it('supports some() and Some() function and constructor', () => {
    const s1 = some(42);
    const s2 = Some(42);
    const s3 = new Some(42);

    expect(s1.isSome()).toBe(true);
    expect(s2.isSome()).toBe(true);
    expect(s3.isSome()).toBe(true);
    expect(s1.unwrap()).toBe(42);
    expect(s2.unwrap()).toBe(42);
    expect(s3.unwrap()).toBe(42);
    expect(s1 instanceof Some).toBe(true);
    expect(s2 instanceof Some).toBe(true);
    expect(s3 instanceof Some).toBe(true);
    expect(Option.Some(42).unwrap()).toBe(42);
    expect(Option.some(42).unwrap()).toBe(42);
  });

  it('preserves null and undefined inside Some()', () => {
    const someNull = some(null);
    const someUndef = some(undefined);

    expect(someNull.isSome()).toBe(true);
    expect(someNull.unwrap()).toBeNull();
    expect(someUndef.isSome()).toBe(true);
    expect(someUndef.unwrap()).toBeUndefined();
  });

  it('supports none() and None singleton / function', () => {
    const n1 = none();
    const n2 = None;
    const n3 = None();

    expect(n1.isNone()).toBe(true);
    expect(n2.isNone()).toBe(true);
    expect(n3.isNone()).toBe(true);
    expect(n1).toBe(None);
    expect(n3).toBe(None);
    expect(Option.None).toBe(None);
    expect(Option.none()).toBe(None);
  });

  it('supports discriminated union narrowing via _tag', () => {
    const opt: OptionType<number> = some(10);
    if (opt._tag === 'Some') {
      expect(opt.value).toBe(10);
    } else {
      throw new Error('should not be None');
    }

    const noneOpt = none<number>();
    expect(noneOpt._tag).toBe('None');
  });

  it('supports isSome() and isNone() type guards', () => {
    const opt: OptionType<string> = some('rust');
    if (opt.isSome()) {
      expect(opt.value).toBe('rust');
    } else {
      throw new Error('expected Some');
    }

    const empty: OptionType<string> = none();
    expect(empty.isNone()).toBe(true);
    expect(empty.isSome()).toBe(false);
  });

  it('preserves OptionType<T> and _tag narrowing across chained combinators', () => {
    const chained: OptionType<number> = Option.fromNullable('21')
      .map((s) => Number(s))
      .filter((n) => n > 0)
      .andThen((n) => some(n * 2))
      .or(none<number>());

    expect(chained.isSome()).toBe(true);
    if (chained._tag === 'Some') {
      expect(chained.value).toBe(42);
    } else {
      throw new Error('expected Some');
    }
  });
});

describe('OptionPanicError', () => {
  it('supports default and custom messages and extends Error', () => {
    const defaultErr = new OptionPanicError();
    expect(defaultErr).toBeInstanceOf(Error);
    expect(defaultErr).toBeInstanceOf(OptionPanicError);
    expect(defaultErr.name).toBe('OptionPanicError');
    expect(defaultErr.message).toBe(
      'called `Option.unwrap()` on a `None` value',
    );

    const customErr = new OptionPanicError('custom error');
    expect(customErr.message).toBe('custom error');
  });
});

describe('Option Rust-parity Combinators', () => {
  describe('isSomeAnd & isNoneOr', () => {
    it('isSomeAnd returns true only when Some and predicate is satisfied', () => {
      expect(some(2).isSomeAnd((x) => x > 1)).toBe(true);
      expect(some(0).isSomeAnd((x) => x > 1)).toBe(false);
      expect(none<number>().isSomeAnd((x) => x > 1)).toBe(false);
    });

    it('isNoneOr returns true if None, or if Some satisfies predicate', () => {
      expect(some(2).isNoneOr((x) => x > 1)).toBe(true);
      expect(some(0).isNoneOr((x) => x > 1)).toBe(false);
      expect(none<number>().isNoneOr((x) => x > 1)).toBe(true);
    });
  });

  describe('contains', () => {
    it('checks for strict equality of the contained value', () => {
      expect(some(2).contains(2)).toBe(true);
      expect(some(3).contains(2)).toBe(false);
      expect(some(Number.NaN).contains(Number.NaN)).toBe(false);
      expect(none<number>().contains(2)).toBe(false);
    });
  });

  describe('unwrap & expect', () => {
    it('unwraps Some value', () => {
      expect(some('hello').unwrap()).toBe('hello');
      expect(some('hello').expect('should have value')).toBe('hello');
    });

    it('panics on unwrap with OptionPanicError on None', () => {
      expect(() => none().unwrap()).toThrow(OptionPanicError);
      expect(() => none().unwrap()).toThrow(
        'called `Option.unwrap()` on a `None` value',
      );
    });

    it('panics on expect with custom message on None', () => {
      expect(() => none().expect('custom panic msg')).toThrow(OptionPanicError);
      expect(() => none().expect('custom panic msg')).toThrow(
        'custom panic msg',
      );
    });
  });

  describe('unwrapOr & unwrapOrElse', () => {
    it('unwrapOr returns inner value for Some, fallback for None', () => {
      expect(some('car').unwrapOr('bike')).toBe('car');
      expect(none<string>().unwrapOr('bike')).toBe('bike');
    });

    it('unwrapOrElse evaluates function only on None', () => {
      let called = false;
      function fallback(): number {
        called = true;
        return 99;
      }
      expect(some(10).unwrapOrElse(fallback)).toBe(10);
      expect(called).toBe(false);

      expect(none<number>().unwrapOrElse(fallback)).toBe(99);
      expect(called).toBe(true);
    });
  });

  describe('map, mapOr, mapOrElse', () => {
    it('map transforms inner value of Some and preserves None', () => {
      expect(
        some('Rust')
          .map((s) => s.length)
          .unwrap(),
      ).toBe(4);
      const mappedNone = none<string>().map((s) => s.length);
      expect(mappedNone.isNone()).toBe(true);
      expect(mappedNone).toBe(None);
    });

    it('mapOr transforms Some, returns default for None', () => {
      expect(some('foo').mapOr(42, (v) => v.length)).toBe(3);
      expect(none<string>().mapOr(42, (v) => v.length)).toBe(42);
    });

    it('mapOrElse transforms Some and executes fallback lazily on None', () => {
      const k = 21;
      let defaultCalled = false;
      let mapCalled = false;

      expect(
        some('bar').mapOrElse(
          () => {
            defaultCalled = true;
            return 2 * k;
          },
          (v) => v.length,
        ),
      ).toBe(3);
      expect(defaultCalled).toBe(false);

      expect(
        none<string>().mapOrElse(
          () => 2 * k,
          (v) => {
            mapCalled = true;
            return v.length;
          },
        ),
      ).toBe(42);
      expect(mapCalled).toBe(false);
    });
  });

  describe('and & andThen', () => {
    it('and returns optb if Some, else None singleton', () => {
      const x = some(2);
      const y = none<string>();
      expect(x.and(y)).toBe(None);

      const z = some('foo');
      expect(x.and(z).unwrap()).toBe('foo');

      expect(none().and(some('bar'))).toBe(None);
      expect(none().and(none())).toBe(None);
    });

    it('andThen flatMaps Option lazily', () => {
      let calledOnNone = false;
      function sqThenToString(x: number): OptionType<string> {
        return x > 0 ? some((x * x).toString()) : none();
      }

      expect(some(2).andThen(sqThenToString).unwrap()).toBe('4');
      expect(some(-1).andThen(sqThenToString)).toBe(None);
      expect(
        none<number>().andThen((x) => {
          calledOnNone = true;
          return sqThenToString(x);
        }),
      ).toBe(None);
      expect(calledOnNone).toBe(false);
    });
  });

  describe('filter', () => {
    it('retains Some if predicate is true, else returns None singleton', () => {
      function isEven(n: number): boolean {
        return n % 2 === 0;
      }
      expect(none<number>().filter(isEven)).toBe(None);
      expect(some(3).filter(isEven)).toBe(None);
      expect(some(4).filter(isEven).unwrap()).toBe(4);
    });

    it('narrows type when given a type-guard predicate', () => {
      const mixed: OptionType<string | number> = some('hello');
      const onlyStr: OptionType<string> = mixed.filter(
        (v): v is string => typeof v === 'string',
      );
      expect(onlyStr.unwrap()).toBe('hello');

      const num: OptionType<string | number> = some(123);
      const notStr: OptionType<string> = num.filter(
        (v): v is string => typeof v === 'string',
      );
      expect(notStr).toBe(None);
    });
  });

  describe('or, orElse, xor', () => {
    it('or returns self if Some, otherwise optb', () => {
      const x = some(2);
      const y = none<number>();
      expect(x.or(y).unwrap()).toBe(2);
      expect(x.or(some(100)).unwrap()).toBe(2);
      expect(y.or(x).unwrap()).toBe(2);
      expect(y.or(none())).toBe(None);
    });

    it('orElse computes fallback lazily only if None', () => {
      let calledOnSome = false;
      function nobody(): OptionType<string> {
        return none<string>();
      }
      function vikings(): OptionType<string> {
        calledOnSome = true;
        return some('vikings');
      }

      expect(some('barbarians').orElse(vikings).unwrap()).toBe('barbarians');
      expect(calledOnSome).toBe(false);

      expect(none<string>().orElse(vikings).unwrap()).toBe('vikings');
      expect(calledOnSome).toBe(true);
      expect(none<string>().orElse(nobody)).toBe(None);
    });

    it('xor returns Some if exactly one is Some, else None singleton', () => {
      const a = some(2);
      const b = none<number>();
      expect(a.xor(b).unwrap()).toBe(2);
      expect(b.xor(a).unwrap()).toBe(2);
      expect(a.xor(some(4))).toBe(None);
      expect(b.xor(none())).toBe(None);
    });
  });

  describe('zip & zipWith', () => {
    it('zip pairs two Options if both are Some', () => {
      const x = some(1);
      const y = some('hi');
      const z = none<string>();

      expect(x.zip(y).unwrap()).toEqual([1, 'hi']);
      expect(x.zip(z)).toBe(None);
      expect(none().zip(y)).toBe(None);
      expect(none().zip(z)).toBe(None);
    });

    it('zipWith combines two Options lazily with mapping function', () => {
      const x = some(10);
      const y = some(5);
      const z = none<number>();
      let calledWhenNone = false;

      expect(x.zipWith(y, (a, b) => a + b).unwrap()).toBe(15);
      expect(
        x.zipWith(z, (a, b) => {
          calledWhenNone = true;
          return a + b;
        }),
      ).toBe(None);
      expect(
        none<number>().zipWith(y, (a, b) => {
          calledWhenNone = true;
          return a + b;
        }),
      ).toBe(None);
      expect(
        none<number>().zipWith(z, (a, b) => {
          calledWhenNone = true;
          return a + b;
        }),
      ).toBe(None);
      expect(calledWhenNone).toBe(false);
    });
  });

  describe('flatten', () => {
    it('flattens nested Options', () => {
      const nested = some(some(6));
      expect(nested.flatten().unwrap()).toBe(6);

      const nestedNone = some(none<number>());
      expect(nestedNone.flatten()).toBe(None);

      const outerNone = none<OptionType<number>>();
      expect(outerNone.flatten()).toBe(None);
    });
  });

  describe('inspect & tap', () => {
    it('executes side effect only for Some and returns self', () => {
      let inspectVal = 0;
      const someOpt = some(42);
      const inspected = someOpt.inspect((v) => {
        inspectVal = v;
      });
      expect(inspectVal).toBe(42);
      expect(inspected).toBe(someOpt);

      let tapVal = 0;
      const tapped = someOpt.tap((v) => {
        tapVal = v;
      });
      expect(tapVal).toBe(42);
      expect(tapped).toBe(someOpt);

      let noneInspectVal = 0;
      const noneInspected = none<number>().inspect((v) => {
        noneInspectVal = v;
      });
      expect(noneInspectVal).toBe(0);
      expect(noneInspected).toBe(None);

      let noneTapVal = 0;
      const noneTapped = none<number>().tap((v) => {
        noneTapVal = v;
      });
      expect(noneTapVal).toBe(0);
      expect(noneTapped).toBe(None);
    });
  });

  describe('match pattern matching', () => {
    it('supports object-style match { Some, None }', () => {
      const s = some(5);
      const matchedSome = s.match({
        Some: (v) => `Got ${v}`,
        None: () => 'Empty',
      });
      expect(matchedSome).toBe('Got 5');

      const n = none<number>();
      const matchedNone = n.match({
        Some: (v) => `Got ${v}`,
        None: () => 'Empty',
      });
      expect(matchedNone).toBe('Empty');
    });

    it('supports positional match(onSome, onNone)', () => {
      const s = some(100);
      expect(
        s.match(
          (v) => v * 2,
          () => 0,
        ),
      ).toBe(200);

      const n = none<number>();
      expect(
        n.match(
          (v) => v * 2,
          () => -1,
        ),
      ).toBe(-1);
    });

    it('throws TypeError if positional match is missing onNone callback', () => {
      const invalidCallSome = some(1).match as unknown as (
        fn: (v: number) => number,
      ) => number;
      expect(() => invalidCallSome((v) => v)).toThrow(TypeError);

      const invalidCallNone = none<number>().match as unknown as (
        fn: (v: number) => number,
      ) => number;
      expect(() => invalidCallNone((v) => v)).toThrow(TypeError);
    });
  });

  describe('interop & conversions', () => {
    it('converts toNullable and toUndefined', () => {
      expect(some(10).toNullable()).toBe(10);
      expect(none().toNullable()).toBeNull();

      expect(some('ok').toUndefined()).toBe('ok');
      expect(none().toUndefined()).toBeUndefined();
    });

    it('serializes to JSON and string correctly', () => {
      expect(JSON.stringify({ val: some(123) })).toBe('{"val":123}');
      expect(JSON.stringify({ val: none() })).toBe('{"val":null}');

      expect(some('rust').toString()).toBe('Some(rust)');
      expect(some(Symbol('sym')).toString()).toBe('Some(Symbol(sym))');
      expect(none().toString()).toBe('None');
    });

    it('converts to Result with okOr and okOrElse', () => {
      const s = some(42);
      const r1 = s.okOr('error');
      expect(r1.ok).toBe(true);
      expect(r1.isOk()).toBe(true);
      expect(r1.isErr()).toBe(false);
      expect(r1.unwrap()).toBe(42);
      expect(r1.unwrapOr(0)).toBe(42);
      if (r1.ok) {
        expect(r1.value).toBe(42);
      }

      let errFnCalled = false;
      const r1Else = s.okOrElse(() => {
        errFnCalled = true;
        return 'ignored';
      });
      expect(errFnCalled).toBe(false);
      expect(r1Else.unwrap()).toBe(42);

      const n = none<number>();
      const r2 = n.okOr('missing');
      expect(r2.ok).toBe(false);
      expect(r2.isOk()).toBe(false);
      expect(r2.isErr()).toBe(true);
      expect(r2.unwrapOr(0)).toBe(0);
      if (!r2.ok) {
        expect(r2.error).toBe('missing');
      }
      expect(() => r2.unwrap()).toThrow('missing');

      const customErr = new Error('lazy err');
      const r3 = n.okOrElse(() => customErr);
      expect(r3.isErr()).toBe(true);
      expect(() => r3.unwrap()).toThrow(customErr);
    });
  });

  describe('async combinators', () => {
    it('asyncMap resolves transformed Some and preserves None lazily', async () => {
      const s = some(10);
      const mapped = await s.asyncMap(async (x) => x * 3);
      expect(mapped.unwrap()).toBe(30);

      let calledOnNone = false;
      const n = none<number>();
      const noneMapped = await n.asyncMap(async (x) => {
        calledOnNone = true;
        return x * 3;
      });
      expect(noneMapped).toBe(None);
      expect(calledOnNone).toBe(false);
    });

    it('asyncAndThen resolves asynchronous monadic chain lazily', async () => {
      const s = some('token');
      const chained = await s.asyncAndThen(async (t) => some(`${t}_verified`));
      expect(chained.unwrap()).toBe('token_verified');

      const failedChain = await s.asyncAndThen(async () => none());
      expect(failedChain).toBe(None);

      let calledOnNone = false;
      const n = none<string>();
      const noneChained = await n.asyncAndThen(async (t) => {
        calledOnNone = true;
        return some(`${t}_verified`);
      });
      expect(noneChained).toBe(None);
      expect(calledOnNone).toBe(false);
    });
  });

  describe('iterable protocol', () => {
    it('iterates once over Some and zero times over None', () => {
      const someItems: number[] = [];
      for (const item of some(77)) {
        someItems.push(item);
      }
      expect(someItems).toEqual([77]);
      expect([...some(77)]).toEqual([77]);

      const noneItems: number[] = [];
      for (const item of none()) {
        noneItems.push(item);
      }
      expect(noneItems).toEqual([]);
      expect([...none()]).toEqual([]);
    });
  });
});
