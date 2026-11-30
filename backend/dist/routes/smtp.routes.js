"use strict";
/**
 * SMTP Routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const smtp_controller_1 = require("../controllers/smtp.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const smtp_validator_1 = require("../validators/smtp.validator");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authenticate);
router.get('/presets', smtp_controller_1.smtpController.getPresets);
router.get('/', smtp_controller_1.smtpController.getAll);
router.get('/:id', smtp_controller_1.smtpController.getById);
router.post('/', (0, validate_middleware_1.validateBody)(smtp_validator_1.createSmtpSchema), smtp_controller_1.smtpController.create);
router.put('/:id', (0, validate_middleware_1.validateBody)(smtp_validator_1.updateSmtpSchema), smtp_controller_1.smtpController.update);
router.delete('/:id', smtp_controller_1.smtpController.delete);
router.post('/:id/test', (0, validate_middleware_1.validateBody)(smtp_validator_1.testSmtpSchema), smtp_controller_1.smtpController.test);
router.patch('/:id/default', smtp_controller_1.smtpController.setDefault);
router.patch('/:id/toggle', smtp_controller_1.smtpController.toggleEnabled);
exports.default = router;
//# sourceMappingURL=smtp.routes.js.map