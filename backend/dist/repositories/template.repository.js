"use strict";
/**
 * Template Repository — Database Access Layer
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.templateRepository = exports.TemplateRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
class TemplateRepository {
    async create(data) {
        return database_1.default.template.create({ data });
    }
    async findById(id) {
        return database_1.default.template.findUnique({ where: { id } });
    }
    async findAll(params) {
        const [templates, total] = await Promise.all([
            database_1.default.template.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: params.orderBy,
            }),
            database_1.default.template.count({ where: params.where }),
        ]);
        return { templates, total };
    }
    async update(id, data) {
        return database_1.default.template.update({ where: { id }, data });
    }
    async delete(id) {
        return database_1.default.template.delete({ where: { id } });
    }
    async count(userId) {
        return database_1.default.template.count({ where: { userId } });
    }
}
exports.TemplateRepository = TemplateRepository;
exports.templateRepository = new TemplateRepository();
//# sourceMappingURL=template.repository.js.map