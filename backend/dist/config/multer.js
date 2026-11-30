"use strict";
/**
 * Multer Configuration — File Upload Handling
 * Organized storage with type validation and size limits
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.avatarUpload = exports.importUpload = exports.attachmentUpload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
const env_1 = require("./env");
const fs_1 = __importDefault(require("fs"));
// Ensure upload directories exist
const uploadDirs = ['attachments', 'imports', 'templates', 'avatars'];
uploadDirs.forEach((dir) => {
    const fullPath = path_1.default.join(env_1.env.UPLOAD_DIR, dir);
    if (!fs_1.default.existsSync(fullPath)) {
        fs_1.default.mkdirSync(fullPath, { recursive: true });
    }
});
/**
 * Create storage engine for a specific upload type
 */
const createStorage = (subDir) => multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, path_1.default.join(env_1.env.UPLOAD_DIR, subDir));
    },
    filename: (_req, file, cb) => {
        const ext = path_1.default.extname(file.originalname);
        const uniqueName = `${(0, uuid_1.v4)()}${ext}`;
        cb(null, uniqueName);
    },
});
/**
 * File filter for allowed MIME types
 */
const fileFilter = (allowedTypes) => {
    return (_req, file, cb) => {
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error(`File type ${file.mimetype} is not allowed. Allowed: ${allowedTypes.join(', ')}`));
        }
    };
};
// Attachment upload config (PDF, images, DOCX, ZIP)
exports.attachmentUpload = (0, multer_1.default)({
    storage: createStorage('attachments'),
    limits: { fileSize: env_1.env.MAX_FILE_SIZE },
    fileFilter: fileFilter([
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/zip',
        'application/x-zip-compressed',
    ]),
});
// Import upload config (Excel, CSV)
exports.importUpload = (0, multer_1.default)({
    storage: createStorage('imports'),
    limits: { fileSize: env_1.env.MAX_FILE_SIZE },
    fileFilter: fileFilter([
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ]),
});
// Avatar upload config
exports.avatarUpload = (0, multer_1.default)({
    storage: createStorage('avatars'),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for avatars
    fileFilter: fileFilter(['image/jpeg', 'image/png', 'image/webp']),
});
//# sourceMappingURL=multer.js.map