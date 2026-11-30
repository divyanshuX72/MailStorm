/**
 * Logger Utility
 * Structured logging for the application
 */
declare class Logger {
    private level;
    constructor();
    private formatMessage;
    error(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    info(message: string, meta?: Record<string, unknown>): void;
    debug(message: string, meta?: Record<string, unknown>): void;
}
export declare const logger: Logger;
export default logger;
//# sourceMappingURL=logger.d.ts.map