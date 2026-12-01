"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EncryptionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionService = void 0;
const common_1 = require("@nestjs/common");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const os = require("os");
let EncryptionService = EncryptionService_1 = class EncryptionService {
    constructor() {
        this.logger = new common_1.Logger(EncryptionService_1.name);
        this.key = this.loadOrGenerateKey();
    }
    loadOrGenerateKey() {
        const keyDir = process.env.ENCRYPTION_KEY_DIR ||
            path.join(os.homedir(), '.amranemeuble');
        const keyPath = path.join(keyDir, 'meta_capi.key');
        try {
            if (fs.existsSync(keyPath)) {
                const hex = fs.readFileSync(keyPath, 'utf8').trim();
                const buf = Buffer.from(hex, 'hex');
                if (buf.length === 32) {
                    return buf;
                }
                this.logger.warn(`Invalid key length in ${keyPath}, regenerating...`);
            }
            if (!fs.existsSync(keyDir)) {
                fs.mkdirSync(keyDir, { recursive: true, mode: 0o700 });
            }
            const newKey = crypto.randomBytes(32);
            fs.writeFileSync(keyPath, newKey.toString('hex'), {
                encoding: 'utf8',
                mode: 0o600,
            });
            this.logger.log(`🔐 Generated new AES-256 encryption key at ${keyPath}`);
            return newKey;
        }
        catch (err) {
            this.logger.error(`Failed to access or create key file at ${keyPath}: ${err.message}. Using fallback in-memory key.`);
            const fallbackSecret = process.env.JWT_SECRET || 'amrane-meuble-fallback-secret-seed-2026';
            return crypto.createHash('sha256').update(fallbackSecret).digest();
        }
    }
    encrypt(plainText) {
        if (!plainText)
            return '';
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);
        let encrypted = cipher.update(plainText, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag().toString('hex');
        return `${iv.toString('hex')}:${authTag}:${encrypted}`;
    }
    decrypt(cipherPayload) {
        if (!cipherPayload)
            return '';
        try {
            const parts = cipherPayload.split(':');
            if (parts.length !== 3) {
                throw new Error('Malformed encrypted payload format');
            }
            const [ivHex, authTagHex, encryptedHex] = parts;
            const iv = Buffer.from(ivHex, 'hex');
            const authTag = Buffer.from(authTagHex, 'hex');
            const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, iv);
            decipher.setAuthTag(authTag);
            let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        }
        catch (err) {
            this.logger.error(`Decryption failed: ${err.message}`);
            throw new Error('Unable to decrypt access token');
        }
    }
    maskToken(token) {
        if (!token)
            return '';
        const clean = token.trim();
        if (clean.length <= 8) {
            return '****';
        }
        return `${clean.substring(0, 4)}...${clean.substring(clean.length - 4)}`;
    }
};
exports.EncryptionService = EncryptionService;
exports.EncryptionService = EncryptionService = EncryptionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], EncryptionService);
//# sourceMappingURL=encryption.service.js.map