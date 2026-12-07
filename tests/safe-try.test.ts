import { describe, expect, it } from 'bun:test';
import {
  None,
  NONE_YIELD_TOKEN,
  none,
  Option,
  OptionPanicError,
  safeTry,
  safeTryAsync,
  some,
} from '../src/index.js';

describe('Option.safeTry & safeTryAsync (Rust `?` operator emulator)', () => {
  it('unwraps successfully when all Options are Some', () => {
    const result = safeTry(function* () {
      const a = yield* some(10).safeUnwrap();
      const b = yield* some(20).safeUnwrap();
      const c = yield* some(12).safeUnwrap();
      return a + b + c;
    });

    expect(result.isSome()).toBe(true);
    expect(result.unwrap()).toBe(42);

    const viaNamespace = Option.safeTry(function* () {
      const x = yield* some(7).safeUnwrap();
      return x * 6;
    });
    expect(viaNamespace.unwrap()).toBe(42);
  });

  it('short-circuits immediately when encountering a None and runs finally blocks', () => {
    let secondStepExecuted = false;
    let finallyRan = false;

    const result = safeTry(function* () {
      try {
        const a = yield* some(10).safeUnwrap();
        const b = yield* none<number>().safeUnwrap();
        secondStepExecuted = true;
        return a + b;
      } finally {
        finallyRan = true;
      }
    });

    expect(result).toBe(None);
    expect(secondStepExecuted).toBe(false);
    expect(finallyRan).toBe(true);
  });

  it('allows returning an Option directly without double wrapping', () => {
    const result = safeTry(function* () {
      const a = yield* some(5).safeUnwrap();
      return some(a * 2);
    });

    expect(result.isSome()).toBe(true);
    expect(result.unwrap()).toBe(10);

    const noneResult = safeTry(function* () {
      yield* some(5).safeUnwrap();
      return none();
    });

    expect(noneResult).toBe(None);
  });

  it('bubbles unhandled exceptions thrown inside generator', () => {
    expect(() =>
      safeTry(function* () {
        yield* some(1).safeUnwrap();
        throw new Error('generator error');
      }),
    ).toThrow('generator error');
  });

  it('supports async safeTryAsync with Promises, direct Options, errors, and early exit', async () => {
    let step2Called = false;
    let asyncFinallyRan = false;

    const successResult = await safeTryAsync(async function* () {
      const a = yield* some(100).safeUnwrap();
      const b = yield* (await Promise.resolve(some(200))).safeUnwrap();
      return a + b;
    });

    expect(successResult.isSome()).toBe(true);
    expect(successResult.unwrap()).toBe(300);

    const directOption = await Option.safeTryAsync(async function* () {
      const a = yield* some(15).safeUnwrap();
      return some(a * 2);
    });
    expect(directOption.unwrap()).toBe(30);

    const directNone = await safeTryAsync(async function* () {
      yield* some(15).safeUnwrap();
      return none();
    });
    expect(directNone).toBe(None);

    const noneResult = await safeTryAsync(async function* () {
      try {
        const a = yield* some(1).safeUnwrap();
        const b = yield* none<number>().safeUnwrap();
        step2Called = true;
        return a + b;
      } finally {
        asyncFinallyRan = true;
      }
    });

    expect(noneResult).toBe(None);
    expect(step2Called).toBe(false);
    expect(asyncFinallyRan).toBe(true);

    await expect(
      safeTryAsync(async function* () {
        yield* some(1).safeUnwrap();
        throw new Error('async generator error');
      }),
    ).rejects.toThrow('async generator error');
  });

  it('safeUnwrap yields NONE_YIELD_TOKEN and panics if resumed outside safeTry', () => {
    const someGen = some(99).safeUnwrap();
    expect(someGen.next()).toEqual({ value: 99, done: true });

    const noneGen = none<number>().safeUnwrap();
    expect(noneGen.next()).toEqual({ value: NONE_YIELD_TOKEN, done: false });
    expect(() => noneGen.next()).toThrow(OptionPanicError);
  });
});
