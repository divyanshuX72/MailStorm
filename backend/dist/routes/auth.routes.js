"use strict";
/**
 * Auth Routes
 * All authentication-related API endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const auth_validator_1 = require("../validators/auth.validator");
const router = (0, express_1.Router)();
// Public routes (with rate limiting)
router.post('/register', rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validateBody)(auth_validator_1.registerSchema), auth_controller_1.authController.register);
router.post('/login', rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validateBody)(auth_validator_1.loginSchema), auth_controller_1.authController.login);
router.post('/forgot-password', rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validateBody)(auth_validator_1.forgotPasswordSchema), auth_controller_1.authController.forgotPassword);
router.post('/reset-password', rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validateBody)(auth_validator_1.resetPasswordSchema), auth_controller_1.authController.resetPassword);
router.post('/refresh-token', auth_controller_1.authController.refreshToken);
// Protected routes
router.post('/logout', auth_middleware_1.authenticate, auth_controller_1.authController.logout);
router.get('/profile', auth_middleware_1.authenticate, auth_controller_1.authController.getProfile);
router.put('/profile', auth_middleware_1.authenticate, (0, validate_middleware_1.validateBody)(auth_validator_1.updateProfileSchema), auth_controller_1.authController.updateProfile);
router.put('/change-password', auth_middleware_1.authenticate, (0, validate_middleware_1.validateBody)(auth_validator_1.changePasswordSchema), auth_controller_1.authController.changePassword);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map