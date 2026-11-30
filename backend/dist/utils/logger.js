"use strict";
/**
 * Logger Utility
 * Structured logging for the application
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const LOG_LEVELS = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3,
};
class Logger {
    level;
    constructor() {
        const envLevel = (process.env.NODE_ENV === 'production' ? 'WARN' : 'DEBUG');
        this.level = LOG_LEVELS[envLevel];
    }
    formatMessage(level, message, meta) {
        const timestamp = new Date().toISOString();
        const metaStr = meta ? ` | ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] [${level}] ${message}${metaStr}`;
    }
    error(message, meta) {
        if (this.level >= LOG_LEVELS.ERROR) {
            console.error(this.formatMessage('ERROR', message, meta));
        }
    }
    warn(message, meta) {
        if (this.level >= LOG_LEVELS.WARN) {
            console.warn(this.formatMessage('WARN', message, meta));
        }
    }
    info(message, meta) {
        if (this.level >= LOG_LEVELS.INFO) {
            console.info(this.formatMessage('INFO', message, meta));
        }
    }
    debug(message, meta) {
        if (this.level >= LOG_LEVELS.DEBUG) {
            console.debug(this.formatMessage('DEBUG', message, meta));
        }
    }
}
exports.logger = new Logger();
exports.default = exports.logger;
//# sourceMappingURL=logger.js.map