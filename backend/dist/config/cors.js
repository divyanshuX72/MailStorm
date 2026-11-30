"use strict";
/**
 * CORS Configuration
 * Controls which origins, methods, and headers are allowed
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = void 0;
const env_1 = require("./env");
exports.corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = [
            ...env_1.env.CORS_ORIGIN.split(',').map((o) => o.trim()),
            ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
            ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
            'http://127.0.0.1:5173',
            'http://localhost:5173'
        ];
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error(`Origin ${origin} not allowed by CORS`));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Disposition'],
    maxAge: 86400, // 24 hours
};
//# sourceMappingURL=cors.js.map