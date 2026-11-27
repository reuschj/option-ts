import { describe, expect, it } from 'bun:test';
import { none, Option, safeTry, safeTryAsync, some } from '../src/index.js';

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
  });

  it('short-circuits immediately when encountering a None', () => {
    let secondStepExecuted = false;

    const result = safeTry(function* () {
      const a = yield* some(10).safeUnwrap();
      const b = yield* none<number>().safeUnwrap();
      secondStepExecuted = true;
      return a + b;
    });

    expect(result.isNone()).toBe(true);
    expect(secondStepExecuted).toBe(false);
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

    expect(noneResult.isNone()).toBe(true);
  });

  it('bubbles unhandled exceptions thrown inside generator', () => {
    expect(() =>
      safeTry(function* () {
        yield* some(1).safeUnwrap();
        throw new Error('generator error');
      })
    ).toThrow('generator error');
  });

  it('supports async safeTryAsync with Promises and early exit', async () => {
    let step2Called = false;

    const successResult = await safeTryAsync(async function* () {
      const a = yield* some(100).safeUnwrap();
      const b = yield* (await Promise.resolve(some(200))).safeUnwrap();
      return a + b;
    });

    expect(successResult.isSome()).toBe(true);
    expect(successResult.unwrap()).toBe(300);

    const noneResult = await safeTryAsync(async function* () {
      const a = yield* some(1).safeUnwrap();
      const b = yield* none<number>().safeUnwrap();
      step2Called = true;
      return a + b;
    });

    expect(noneResult.isNone()).toBe(true);
    expect(step2Called).toBe(false);
  });
});
