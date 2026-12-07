/**
 * Error thrown when attempting to unwrap a `None` value in `option-ts`.
 * Matches the panic behavior of Rust's `Option::unwrap()` and `Option::expect()`.
 */
export class OptionPanicError extends Error {
  /**
   * Creates a new `OptionPanicError`.
   *
   * @param message - Custom panic error message, or default unwrap message.
   */
  public constructor(
    message: string = 'called `Option.unwrap()` on a `None` value',
  ) {
    super(message);
    this.name = 'OptionPanicError';

    // Maintains proper stack trace in V8 / Node / Bun
    const errConstructor = Error as unknown as {
      captureStackTrace?: (target: object, constructor: Function) => void;
    };
    if (typeof errConstructor.captureStackTrace === 'function') {
      errConstructor.captureStackTrace(this, OptionPanicError);
    }
  }
}
