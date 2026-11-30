"use strict";
/**
 * AES-256-GCM Encryption Service
 * Used to encrypt sensitive data like SMTP passwords
 * Never stores plain-text passwords
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encrypt = encrypt;
exports.decrypt = decrypt;
exports.testEncryption = testEncryption;
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(env_1.env.ENCRYPTION_KEY, 'utf-8');
/**
 * Encrypt a plain text string using AES-256-GCM
 * Returns a combined string: iv:authTag:encrypted (all hex encoded)
 */
function encrypt(plainText) {
    // Generate a random IV for each encryption (more secure than fixed IV)
    const iv = crypto_1.default.randomBytes(16);
    const cipher = crypto_1.default.createCipheriv(ALGORITHM, KEY, iv);
    let encrypted = cipher.update(plainText, 'utf-8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    // Combine IV, auth tag, and encrypted data
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}
/**
 * Decrypt an AES-256-GCM encrypted string
 * Expects format: iv:authTag:encrypted (all hex encoded)
 */
function decrypt(encryptedText) {
    const parts = encryptedText.split(':');
    if (parts.length !== 3) {
        throw new Error('Invalid encrypted text format');
    }
    const [ivHex, authTagHex, encrypted] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto_1.default.createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
    decrypted += decipher.final('utf-8');
    return decrypted;
}
/**
 * Test if encryption/decryption works correctly
 * Used for health checks
 */
function testEncryption() {
    try {
        const testString = 'encryption-test-' + Date.now();
        const encrypted = encrypt(testString);
        const decrypted = decrypt(encrypted);
        return decrypted === testString;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=encryption.service.js.map