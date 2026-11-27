import { describe, expect, it } from 'bun:test';
import {
  None,
  none,
  Option,
  OptionPanicError,
  Some,
  some,
  type OptionType,
} from '../src/index.js';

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
    expect(s1).toBeInstanceOf(Some as any);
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
  });

  it('supports discriminated union narrowing via _tag', () => {
    const opt: OptionType<number> = some(10);
    if (opt._tag === 'Some') {
      expect(opt.value).toBe(10);
    } else {
      throw new Error('should not be None');
    }

    const noneOpt: OptionType<number> = none();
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
      expect(() => none().unwrap()).toThrow('called `Option.unwrap()` on a `None` value');
    });

    it('panics on expect with custom message on None', () => {
      expect(() => none().expect('custom panic msg')).toThrow(OptionPanicError);
      expect(() => none().expect('custom panic msg')).toThrow('custom panic msg');
    });
  });

  describe('unwrapOr & unwrapOrElse', () => {
    it('unwrapOr returns inner value for Some, fallback for None', () => {
      expect(some('car').unwrapOr('bike')).toBe('car');
      expect(none<string>().unwrapOr('bike')).toBe('bike');
    });

    it('unwrapOrElse evaluates function only on None', () => {
      let called = false;
      const fn = () => {
        called = true;
        return 99;
      };
      expect(some(10).unwrapOrElse(fn)).toBe(10);
      expect(called).toBe(false);

      expect(none<number>().unwrapOrElse(fn)).toBe(99);
      expect(called).toBe(true);
    });
  });

  describe('map, mapOr, mapOrElse', () => {
    it('map transforms inner value of Some and preserves None', () => {
      expect(some('Rust').map((s) => s.length).unwrap()).toBe(4);
      expect(none<string>().map((s) => s.length).isNone()).toBe(true);
    });

    it('mapOr transforms Some, returns default for None', () => {
      expect(some('foo').mapOr(42, (v) => v.length)).toBe(3);
      expect(none<string>().mapOr(42, (v) => v.length)).toBe(42);
    });

    it('mapOrElse transforms Some, executes fallback function on None', () => {
      const k = 21;
      expect(some('bar').mapOrElse(() => 2 * k, (v) => v.length)).toBe(3);
      expect(none<string>().mapOrElse(() => 2 * k, (v) => v.length)).toBe(42);
    });
  });

  describe('and & andThen', () => {
    it('and returns optb if Some, else None', () => {
      const x = some(2);
      const y = none<string>();
      expect(x.and(y).isNone()).toBe(true);

      const z = some('foo');
      expect(x.and(z).unwrap()).toBe('foo');

      expect(none().and(some('bar')).isNone()).toBe(true);
    });

    it('andThen flatMaps Option', () => {
      const sqThenToString = (x: number): OptionType<string> =>
        x > 0 ? some((x * x).toString()) : none();

      expect(some(2).andThen(sqThenToString).unwrap()).toBe('4');
      expect(some(-1).andThen(sqThenToString).isNone()).toBe(true);
      expect(none<number>().andThen(sqThenToString).isNone()).toBe(true);
    });
  });

  describe('filter', () => {
    it('retains Some if predicate is true, else returns None', () => {
      const isEven = (n: number) => n % 2 === 0;
      expect(none<number>().filter(isEven).isNone()).toBe(true);
      expect(some(3).filter(isEven).isNone()).toBe(true);
      expect(some(4).filter(isEven).unwrap()).toBe(4);
    });
  });

  describe('or, orElse, xor', () => {
    it('or returns self if Some, otherwise optb', () => {
      const x = some(2);
      const y = none<number>();
      expect(x.or(y).unwrap()).toBe(2);
      expect(y.or(x).unwrap()).toBe(2);
      expect(y.or(none()).isNone()).toBe(true);
    });

    it('orElse computes fallback lazily if None', () => {
      const nobody = () => none<string>();
      const vikings = () => some('vikings');

      expect(some('barbarians').orElse(vikings).unwrap()).toBe('barbarians');
      expect(none<string>().orElse(vikings).unwrap()).toBe('vikings');
      expect(none<string>().orElse(nobody).isNone()).toBe(true);
    });

    it('xor returns Some if exactly one is Some', () => {
      const a = some(2);
      const b = none<number>();
      expect(a.xor(b).unwrap()).toBe(2);
      expect(b.xor(a).unwrap()).toBe(2);
      expect(a.xor(some(4)).isNone()).toBe(true);
      expect(b.xor(none()).isNone()).toBe(true);
    });
  });

  describe('zip & zipWith', () => {
    it('zip pairs two Options if both are Some', () => {
      const x = some(1);
      const y = some('hi');
      const z = none<string>();

      expect(x.zip(y).unwrap()).toEqual([1, 'hi']);
      expect(x.zip(z).isNone()).toBe(true);
      expect(none().zip(y).isNone()).toBe(true);
    });

    it('zipWith combines two Options with mapping function', () => {
      const x = some(10);
      const y = some(5);
      const z = none<number>();

      expect(x.zipWith(y, (a, b) => a + b).unwrap()).toBe(15);
      expect(x.zipWith(z, (a, b: number) => a + b).isNone()).toBe(true);
      expect(none<number>().zipWith(y, (a, b) => a + b).isNone()).toBe(true);
    });
  });

  describe('flatten', () => {
    it('flattens nested Options', () => {
      const nested = some(some(6));
      expect(nested.flatten().unwrap()).toBe(6);

      const nestedNone = some(none());
      expect(nestedNone.flatten().isNone()).toBe(true);

      const empty = some(none());
      expect(empty.flatten().isNone()).toBe(true);
    });
  });

  describe('inspect & tap', () => {
    it('executes side effect only for Some and returns self', () => {
      let value = 0;
      const res = some(42).inspect((v) => {
        value = v;
      });
      expect(value).toBe(42);
      expect(res.unwrap()).toBe(42);

      let noneVal = 0;
      const noneRes = none<number>().tap((v) => {
        noneVal = v;
      });
      expect(noneVal).toBe(0);
      expect(noneRes.isNone()).toBe(true);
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
      expect(s.match((v) => v * 2, () => 0)).toBe(200);

      const n = none<number>();
      expect(n.match((v) => v * 2, () => -1)).toBe(-1);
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
      expect(none().toString()).toBe('None');
    });

    it('converts to Result with okOr and okOrElse', () => {
      const s = some(42);
      const r1 = s.okOr('error');
      expect(r1.ok).toBe(true);
      expect(r1.isOk()).toBe(true);
      expect(r1.unwrap()).toBe(42);

      const n = none<number>();
      const r2 = n.okOr('missing');
      expect(r2.ok).toBe(false);
      expect(r2.isErr()).toBe(true);
      expect(r2.unwrapOr(0)).toBe(0);

      const r3 = n.okOrElse(() => new Error('lazy err'));
      expect(r3.isErr()).toBe(true);
    });
  });

  describe('async combinators', () => {
    it('asyncMap resolves transformed Some and preserves None', async () => {
      const s = some(10);
      const mapped = await s.asyncMap(async (x) => x * 3);
      expect(mapped.unwrap()).toBe(30);

      const n = none<number>();
      const noneMapped = await n.asyncMap(async (x) => x * 3);
      expect(noneMapped.isNone()).toBe(true);
    });

    it('asyncAndThen resolves asynchronous monadic chain', async () => {
      const s = some('token');
      const chained = await s.asyncAndThen(async (t) => some(`${t}_verified`));
      expect(chained.unwrap()).toBe('token_verified');

      const failedChain = await s.asyncAndThen(async () => none());
      expect(failedChain.isNone()).toBe(true);

      const n = none<string>();
      const noneChained = await n.asyncAndThen(async (t) => some(`${t}_verified`));
      expect(noneChained.isNone()).toBe(true);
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
