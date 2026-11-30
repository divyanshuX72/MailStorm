/**
 * AES-256-GCM Encryption Service
 * Used to encrypt sensitive data like SMTP passwords
 * Never stores plain-text passwords
 */
/**
 * Encrypt a plain text string using AES-256-GCM
 * Returns a combined string: iv:authTag:encrypted (all hex encoded)
 */
export declare function encrypt(plainText: string): string;
/**
 * Decrypt an AES-256-GCM encrypted string
 * Expects format: iv:authTag:encrypted (all hex encoded)
 */
export declare function decrypt(encryptedText: string): string;
/**
 * Test if encryption/decryption works correctly
 * Used for health checks
 */
export declare function testEncryption(): boolean;
//# sourceMappingURL=encryption.service.d.ts.map