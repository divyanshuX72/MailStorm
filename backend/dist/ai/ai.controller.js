"use strict";
/**
 * AI Controller — Request Handler for AI Commands
 * Orchestrates the full pipeline: LLM → Parse → Validate → Execute
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiController = void 0;
const openrouter_service_1 = require("./openrouter.service");
const validation_service_1 = require("./validation.service");
const execution_service_1 = require("./execution.service");
const helpers_1 = require("../utils/helpers");
const logger_1 = __importDefault(require("../utils/logger"));
class AIController {
    /**
     * POST /api/ai-command
     * Process a natural language command through the AI pipeline
     */
    async executeCommand(req, res, next) {
        try {
            const userId = req.user.userId;
            const { command } = req.body;
            // 1. Input validation
            if (!command || typeof command !== 'string' || command.trim().length === 0) {
                (0, helpers_1.sendError)(res, 'Command is required', 400);
                return;
            }
            const trimmedCommand = command.trim();
            if (trimmedCommand.length > 500) {
                (0, helpers_1.sendError)(res, 'Command is too long (max 500 characters)', 400);
                return;
            }
            logger_1.default.info(`AI command received from user ${userId}: "${trimmedCommand}"`);
            // 2. Send to LLM and parse response
            const parseResult = await (0, openrouter_service_1.processCommand)(userId, trimmedCommand);
            if (!parseResult.success || !parseResult.command) {
                (0, helpers_1.sendSuccess)(res, {
                    status: 'error',
                    stage: 'parsing',
                    parsedCommand: null,
                    validation: null,
                    execution: null,
                    error: parseResult.error || 'Unable to understand command. Please try rephrasing.',
                }, 'AI could not understand the command');
                return;
            }
            // 3. Validate against database
            const validationResult = await (0, validation_service_1.validateCommand)(userId, parseResult.command);
            if (!validationResult.valid) {
                (0, helpers_1.sendSuccess)(res, {
                    status: 'error',
                    stage: 'validation',
                    parsedCommand: parseResult.command,
                    validation: {
                        valid: false,
                        errors: validationResult.errors,
                    },
                    execution: null,
                    error: validationResult.errors.join('. '),
                }, 'Validation failed');
                return;
            }
            // 4. Execute command
            let executionResult;
            if (validationResult.resolved.action === 'send_email') {
                executionResult = await (0, execution_service_1.executeSendEmail)(userId, validationResult.resolved);
            }
            else if (validationResult.resolved.action === 'run_campaign') {
                executionResult = await (0, execution_service_1.executeRunCampaign)(userId, validationResult.resolved);
            }
            else {
                (0, helpers_1.sendError)(res, 'Unknown resolved action', 500);
                return;
            }
            // 5. Return result
            (0, helpers_1.sendSuccess)(res, {
                status: executionResult.success ? 'success' : 'error',
                stage: executionResult.success ? 'completed' : 'execution',
                parsedCommand: parseResult.command,
                validation: {
                    valid: true,
                    resolved: validationResult.resolved,
                },
                execution: executionResult,
                error: executionResult.success ? null : executionResult.error,
            }, executionResult.success ? 'Command executed successfully' : 'Execution failed');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.aiController = new AIController();
//# sourceMappingURL=ai.controller.js.map