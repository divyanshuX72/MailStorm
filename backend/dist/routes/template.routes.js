"use strict";
/**
 * Template Routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const template_controller_1 = require("../controllers/template.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const template_validator_1 = require("../validators/template.validator");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.post('/preview', template_controller_1.templateController.preview);
router.get('/', template_controller_1.templateController.getAll);
router.get('/:id', template_controller_1.templateController.getById);
router.post('/', (0, validate_middleware_1.validateBody)(template_validator_1.createTemplateSchema), template_controller_1.templateController.create);
router.put('/:id', (0, validate_middleware_1.validateBody)(template_validator_1.updateTemplateSchema), template_controller_1.templateController.update);
router.delete('/:id', template_controller_1.templateController.delete);
exports.default = router;
//# sourceMappingURL=template.routes.js.map