import { errorMessageOf } from './extract-error-message.js'

/**
 * Base application error. Carries an optional `context` record that is merged
 * onto the error instance so callers can attach structured diagnostic data
 * (e.g. the URL that failed, the conversation ID being processed) without
 * building a new error subclass per site.
 *
 * why: every error site in the codebase used to attach ad-hoc properties;
 * a single base class centralizes context handling and keeps stack traces
 * readable.
 */
export class BaseAppError extends Error {
  constructor(message: string, options?: { cause?: unknown; context?: Record<string, unknown> }) {
    super(message, { cause: options?.cause })
    if (options?.context) {
      Object.assign(this, options.context)
    }
  }
}

/**
 * True when `error` is an instance of any of the supplied error classes.
 * Useful for classifying errors at catch sites without instanceof chains.
 *
 * why: avoids verbose `error instanceof X || error instanceof Y` chains at
 * every catch site; one call covers all relevant classes.
 */
export function isTypedError(
  error: unknown,
  ...errorClasses: (new (
    message: string,
    options?: { cause?: unknown; context?: Record<string, unknown> }
  ) => Error)[]
): boolean {
  return errorClasses.some((ErrorClass) => error instanceof ErrorClass)
}

/**
 * Extracts extra enumerable properties from an Error (beyond name/message/stack/cause).
 * Returns undefined when there are none.
 *
 * why: callers need structured context from errors (e.g. `context.url`) to
 * write useful diagnostics without string-parsing messages.
 */
export function extractErrorContext(error: unknown): Record<string, unknown> | undefined {
  if (error instanceof Error) {
    const { name, message, stack, cause, ...rest } = error
    return Object.keys(rest).length > 0 ? rest : undefined
  }
  return undefined
}

/**
 * Formats an error for logging: message plus any structured context as JSON.
 *
 * why: keeps log lines self-contained so operators can see the error and its
 * context in one line instead of digging into the error object.
 */
export function formatErrorForLog(error: unknown): string {
  const errorMessage = errorMessageOf(error)
  const ctx = extractErrorContext(error)
  return ctx ? `${errorMessage} | context: ${JSON.stringify(ctx)}` : errorMessage
}
