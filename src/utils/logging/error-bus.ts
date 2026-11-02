import { EventEmitter } from 'node:events'
import { logger } from './logger.js'
import { errorMessageOf } from '../extract-error-message.js'

export interface AppError {
  message: string
  error?: unknown
  context?: Record<string, unknown>
  timestamp: Date
}

/**
 * Centralized error bus for the application. Emits 'error' events that the
 * default listener routes through the structured logger with redaction.
 *
 * why: every catch site in the codebase used to call logger.error directly
 * with inconsistent formatting; the bus centralizes emission so context,
 * timestamp, and debug-mode error text are handled uniformly in one place.
 */
class ErrorBus extends EventEmitter {
  constructor() {
    super()
    this.on('error', (appError: AppError) => {
      const errorContext = appError.context
      const contextSuffix = errorContext ? ` | Context: ${JSON.stringify(errorContext)}` : ''
      logger.error(`${appError.message}${contextSuffix}`)

      const isDebugEnabled = !!process.env['DEBUG']
      if (appError.error && isDebugEnabled) {
        logger.error(errorMessageOf(appError.error))
      }
    })
  }

  /**
   * Emits an error through the bus. The default listener logs it; additional
   * listeners can be registered for telemetry or crash reporting.
   *
   * why: catch sites call emitError instead of logger.error directly, so the
   * same error shape (message + optional error + context) flows everywhere.
   */
  emitError(message: string, error?: unknown, context?: Record<string, unknown>): void {
    const appError: AppError = {
      message,
      error,
      context,
      timestamp: new Date(),
    }
    this.emit('error', appError)
  }
}

export const errorBus = new ErrorBus()
