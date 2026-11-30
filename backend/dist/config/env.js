"use strict";
/**
 * Environment Configuration — Validated with Zod
 * Ensures all required env vars are present and correctly typed at startup
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    // Application
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    PORT: zod_1.z.string().transform(Number).default('5000'),
    APP_NAME: zod_1.z.string().default('Email Campaign Manager'),
    APP_URL: zod_1.z.string().url().default('http://localhost:5173'),
    API_URL: zod_1.z.string().url().default('http://localhost:5000'),
    // Database
    DATABASE_URL: zod_1.z.string().min(1, 'DATABASE_URL is required'),
    // JWT
    JWT_ACCESS_SECRET: zod_1.z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
    JWT_ACCESS_EXPIRY: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRY: zod_1.z.string().default('7d'),
    // Encryption
    ENCRYPTION_KEY: zod_1.z.string().length(32, 'ENCRYPTION_KEY must be exactly 32 characters'),
    ENCRYPTION_IV: zod_1.z.string().length(16, 'ENCRYPTION_IV must be exactly 16 characters'),
    // CORS
    CORS_ORIGIN: zod_1.z.string().default('http://localhost:5173'),
    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: zod_1.z.string().transform(Number).default('900000'),
    RATE_LIMIT_MAX_REQUESTS: zod_1.z.string().transform(Number).default('100'),
    // File Uploads
    MAX_FILE_SIZE: zod_1.z.string().transform(Number).default('10485760'),
    UPLOAD_DIR: zod_1.z.string().default(process.env.VERCEL ? '/tmp/uploads' : './uploads'),
    // Logging
    LOG_LEVEL: zod_1.z.string().default('dev'),
    // Email Defaults
    DEFAULT_FROM_EMAIL: zod_1.z.string().email().default('noreply@example.com'),
    DEFAULT_FROM_NAME: zod_1.z.string().default('Email Campaign Manager'),
    // Campaign Defaults
    DEFAULT_BATCH_SIZE: zod_1.z.string().transform(Number).default('50'),
    DEFAULT_DELAY_MS: zod_1.z.string().transform(Number).default('1000'),
    MAX_RETRY_ATTEMPTS: zod_1.z.string().transform(Number).default('3'),
    // AI / OpenRouter
    OPENROUTER_API_KEY: zod_1.z.string().optional().default(''),
    OPENROUTER_MODEL: zod_1.z.string().optional().default('openrouter/auto'),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('❌ Invalid environment variables:');
    console.error(parsed.error.flatten().fieldErrors);
    process.exit(1);
}
exports.env = parsed.data;
//# sourceMappingURL=env.js.map