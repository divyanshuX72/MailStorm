"use strict";
/**
 * Campaign Routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const campaign_controller_1 = require("../controllers/campaign.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const campaign_validator_1 = require("../validators/campaign.validator");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.get('/', campaign_controller_1.campaignController.getAll);
router.get('/:id', campaign_controller_1.campaignController.getById);
router.post('/', (0, validate_middleware_1.validateBody)(campaign_validator_1.createCampaignSchema), campaign_controller_1.campaignController.create);
router.delete('/:id', campaign_controller_1.campaignController.delete);
router.post('/:id/duplicate', campaign_controller_1.campaignController.duplicate);
router.post('/:id/rerun', rateLimiter_middleware_1.emailLimiter, campaign_controller_1.campaignController.rerun);
// Campaign actions
router.post('/:id/start', rateLimiter_middleware_1.emailLimiter, campaign_controller_1.campaignController.start);
router.post('/:id/pause', campaign_controller_1.campaignController.pause);
router.post('/:id/resume', campaign_controller_1.campaignController.resume);
router.post('/:id/cancel', campaign_controller_1.campaignController.cancel);
router.post('/:id/retry', rateLimiter_middleware_1.emailLimiter, campaign_controller_1.campaignController.retryFailed);
// Campaign progress and recipients
router.get('/:id/progress', campaign_controller_1.campaignController.getProgress);
router.get('/:id/recipients', campaign_controller_1.campaignController.getRecipients);
exports.default = router;
//# sourceMappingURL=campaign.routes.js.map