"use strict";
/**
 * Server Entry Point
 * Starts the Express server with graceful shutdown handling
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const database_1 = __importDefault(require("./config/database"));
const logger_1 = __importDefault(require("./utils/logger"));
const encryption_service_1 = require("./services/encryption.service");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const PORT = env_1.env.PORT;
/**
 * Ensure required directories exist
 */
function ensureDirectories() {
    const dirs = [
        path_1.default.join(env_1.env.UPLOAD_DIR, 'attachments'),
        path_1.default.join(env_1.env.UPLOAD_DIR, 'imports'),
        path_1.default.join(env_1.env.UPLOAD_DIR, 'templates'),
        path_1.default.join(env_1.env.UPLOAD_DIR, 'avatars'),
    ];
    dirs.forEach((dir) => {
        if (!fs_1.default.existsSync(dir)) {
            fs_1.default.mkdirSync(dir, { recursive: true });
            logger_1.default.info(`Created directory: ${dir}`);
        }
    });
}
/**
 * Start the server
 */
async function startServer() {
    try {
        // Ensure upload directories
        ensureDirectories();
        // Test database connection
        await database_1.default.$connect();
        logger_1.default.info('✅ Database connected successfully');
        // Test encryption
        const encryptionOk = (0, encryption_service_1.testEncryption)();
        if (encryptionOk) {
            logger_1.default.info('✅ Encryption service is working');
        }
        else {
            logger_1.default.error('❌ Encryption service test failed');
            process.exit(1);
        }
        // Start listening
        const server = app_1.default.listen(PORT, () => {
            logger_1.default.info(`
╔══════════════════════════════════════════════════╗
║     Email Campaign Management System API         ║
║──────────────────────────────────────────────────║
║  Environment : ${env_1.env.NODE_ENV.padEnd(33)}║
║  Port        : ${String(PORT).padEnd(33)}║
║  API URL     : ${env_1.env.API_URL.padEnd(33)}║
║  Frontend    : ${env_1.env.APP_URL.padEnd(33)}║
╚══════════════════════════════════════════════════╝
      `);
        });
        // ============================================
        // GRACEFUL SHUTDOWN
        // ============================================
        const gracefulShutdown = async (signal) => {
            logger_1.default.info(`\n${signal} received. Starting graceful shutdown...`);
            server.close(async () => {
                logger_1.default.info('HTTP server closed');
                // Disconnect Prisma
                await database_1.default.$disconnect();
                logger_1.default.info('Database disconnected');
                process.exit(0);
            });
            // Force shutdown after 10 seconds
            setTimeout(() => {
                logger_1.default.error('Forced shutdown after 10 seconds');
                process.exit(1);
            }, 10000);
        };
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        // Handle unhandled errors
        process.on('unhandledRejection', (reason) => {
            logger_1.default.error('Unhandled Rejection', { reason: String(reason) });
        });
        process.on('uncaughtException', (error) => {
            logger_1.default.error('Uncaught Exception', { error: error.message });
            process.exit(1);
        });
    }
    catch (error) {
        logger_1.default.error('Failed to start server', { error: String(error) });
        await database_1.default.$disconnect();
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=server.js.map