/**
 * Unique symbol token used internally by `Option.safeTry` and `Option.safeTryAsync`
 * to detect early termination when `safeUnwrap()` is called on a `None` value.
 */
export const NONE_YIELD_TOKEN = Symbol.for('option-ts.none_yield');

/**
 * Type of the internal yield token emitted by `NoneImpl.safeUnwrap()`.
 */
export type OptionYieldToken = typeof NONE_YIELD_TOKEN;
