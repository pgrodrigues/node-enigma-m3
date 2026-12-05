/**
 * Interface for a logger that can log error and info messages.
 * @interface
 */
export interface LoggerInterface {
  error(message: string): void;
  info(message: string): void;
}

/**
 * Logger that writes error and info messages to the console.
 * @class
 */
export class ConsoleLogger implements LoggerInterface {
  /**
   * Logs an error message.
   *
   * @param {string} message - The error message to be logged.
   */
  error(message: string): void {
    console.error(message);
  }

  /**
   * Logs an info message.
   *
   * @param {string} message - The info message to be logged.
   */
  info(message: string): void {
    console.info(message);
  }
}

/**
 * Logger that discards all messages.
 * @class
 */
export class SilentLogger implements LoggerInterface {
  /**
   * Discards an error message.
   *
   * @param {string} _message - The error message to be discarded.
   */
  error(_message: string): void {
    // Logging is disabled.
  }

  /**
   * Discards an info message.
   *
   * @param {string} _message - The info message to be discarded.
   */
  info(_message: string): void {
    // Logging is disabled.
  }
}
