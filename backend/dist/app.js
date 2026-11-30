"use strict";
/**
 * Express Application Configuration
 * Wires all middleware, routes, and error handling
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const path_1 = __importDefault(require("path"));
const cors_2 = require("./config/cors");
const rateLimiter_middleware_1 = require("./middleware/rateLimiter.middleware");
const errorHandler_middleware_1 = require("./middleware/errorHandler.middleware");
const routes_1 = __importDefault(require("./routes"));
const env_1 = require("./config/env");
const app = (0, express_1.default)();
// ============================================
// SECURITY MIDDLEWARE
// ============================================
// Helmet — sets security-related HTTP headers
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
// CORS — cross-origin resource sharing
app.use((0, cors_1.default)(cors_2.corsOptions));
// Rate limiting — general API protection
app.use('/api', rateLimiter_middleware_1.generalLimiter);
// ============================================
// PARSING MIDDLEWARE
// ============================================
// JSON body parser
app.use(express_1.default.json({ limit: '10mb' }));
// URL-encoded form data parser
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Cookie parser (for refresh token cookie)
app.use((0, cookie_parser_1.default)());
// ============================================
// LOGGING
// ============================================
if (env_1.env.NODE_ENV !== 'test') {
    app.use((0, morgan_1.default)(env_1.env.LOG_LEVEL));
}
// ============================================
// STATIC FILES
// ============================================
// Serve uploaded files
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '..', 'uploads')));
// ============================================
// API ROUTES
// ============================================
app.use('/api', routes_1.default);
// ============================================
// 404 HANDLER
// ============================================
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
    });
});
// ============================================
// ERROR HANDLER
// ============================================
app.use(errorHandler_middleware_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map