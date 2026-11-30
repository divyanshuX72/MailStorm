"use strict";
/**
 * Campaign Controller — Request Handlers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.campaignController = void 0;
const campaign_service_1 = require("../services/campaign.service");
const helpers_1 = require("../utils/helpers");
class CampaignController {
    async create(req, res, next) {
        try {
            const campaign = await campaign_service_1.campaignService.create(req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, campaign, 'Campaign created successfully', 201);
        }
        catch (error) {
            next(error);
        }
    }
    async getAll(req, res, next) {
        try {
            const result = await campaign_service_1.campaignService.getAll(req.user.userId, req.query);
            (0, helpers_1.sendSuccess)(res, result, 'Campaigns retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getById(req, res, next) {
        try {
            const campaign = await campaign_service_1.campaignService.getById(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, campaign, 'Campaign retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async start(req, res, next) {
        try {
            await campaign_service_1.campaignService.start(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Campaign started');
        }
        catch (error) {
            next(error);
        }
    }
    async pause(req, res, next) {
        try {
            await campaign_service_1.campaignService.pause(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Campaign paused');
        }
        catch (error) {
            next(error);
        }
    }
    async resume(req, res, next) {
        try {
            await campaign_service_1.campaignService.resume(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Campaign resumed');
        }
        catch (error) {
            next(error);
        }
    }
    async cancel(req, res, next) {
        try {
            await campaign_service_1.campaignService.cancel(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Campaign cancelled');
        }
        catch (error) {
            next(error);
        }
    }
    async retryFailed(req, res, next) {
        try {
            await campaign_service_1.campaignService.retryFailed(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Retrying failed emails');
        }
        catch (error) {
            next(error);
        }
    }
    async getProgress(req, res, next) {
        try {
            const progress = await campaign_service_1.campaignService.getProgress(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, progress, 'Progress retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getRecipients(req, res, next) {
        try {
            const result = await campaign_service_1.campaignService.getRecipients(req.params.id, req.user.userId, req.query);
            (0, helpers_1.sendSuccess)(res, result, 'Recipients retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async delete(req, res, next) {
        try {
            await campaign_service_1.campaignService.delete(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Campaign deleted');
        }
        catch (error) {
            next(error);
        }
    }
    async duplicate(req, res, next) {
        try {
            const campaign = await campaign_service_1.campaignService.duplicate(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, campaign, 'Campaign duplicated', 201);
        }
        catch (error) {
            next(error);
        }
    }
    async rerun(req, res, next) {
        try {
            const campaign = await campaign_service_1.campaignService.rerun(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, campaign, 'Campaign rerun successfully', 201);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.campaignController = new CampaignController();
//# sourceMappingURL=campaign.controller.js.map