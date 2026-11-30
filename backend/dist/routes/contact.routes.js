"use strict";
/**
 * Contact Routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const contact_controller_1 = require("../controllers/contact.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const multer_1 = require("../config/multer");
const contact_validator_1 = require("../validators/contact.validator");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
// Static routes first (before :id param)
router.get('/groups', contact_controller_1.contactController.getGroups);
router.get('/tags', contact_controller_1.contactController.getTags);
router.post('/import', rateLimiter_middleware_1.uploadLimiter, multer_1.importUpload.single('file'), contact_controller_1.contactController.import);
router.post('/bulk-delete', (0, validate_middleware_1.validateBody)(contact_validator_1.bulkDeleteSchema), contact_controller_1.contactController.bulkDelete);
// CRUD routes
router.get('/', contact_controller_1.contactController.getAll);
router.get('/:id', contact_controller_1.contactController.getById);
router.post('/', (0, validate_middleware_1.validateBody)(contact_validator_1.createContactSchema), contact_controller_1.contactController.create);
router.put('/:id', (0, validate_middleware_1.validateBody)(contact_validator_1.updateContactSchema), contact_controller_1.contactController.update);
router.delete('/:id', contact_controller_1.contactController.delete);
exports.default = router;
//# sourceMappingURL=contact.routes.js.map