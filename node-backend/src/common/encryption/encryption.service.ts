import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private key: Buffer;

  constructor() {
    this.key = this.loadOrGenerateKey();
  }

  /**
   * Load AES-256 key from a secure local file outside the repository,
   * or generate and persist it on the first launch.
   */
  private loadOrGenerateKey(): Buffer {
    const keyDir =
      process.env.ENCRYPTION_KEY_DIR ||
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
    } catch (err: any) {
      this.logger.error(
        `Failed to access or create key file at ${keyPath}: ${err.message}. Using fallback in-memory key.`,
      );
      // Fallback deterministic derivative from JWT_SECRET to avoid data loss if file cannot be written
      const fallbackSecret = process.env.JWT_SECRET || 'amrane-meuble-fallback-secret-seed-2026';
      return crypto.createHash('sha256').update(fallbackSecret).digest();
    }
  }

  /**
   * Encrypt plain text using AES-256-GCM
   * Returns: iv:authTag:encryptedContent
   */
  public encrypt(plainText: string): string {
    if (!plainText) return '';
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);

    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypt AES-256-GCM string
   */
  public decrypt(cipherPayload: string): string {
    if (!cipherPayload) return '';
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
    } catch (err: any) {
      this.logger.error(`Decryption failed: ${err.message}`);
      throw new Error('Unable to decrypt access token');
    }
  }

  /**
   * Mask token for safe display: first 4 and last 4 characters only
   * e.g. "EAAG...a1b2"
   */
  public maskToken(token?: string | null): string {
    if (!token) return '';
    const clean = token.trim();
    if (clean.length <= 8) {
      return '****';
    }
    return `${clean.substring(0, 4)}...${clean.substring(clean.length - 4)}`;
  }
}
