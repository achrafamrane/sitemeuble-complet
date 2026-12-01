export declare class EncryptionService {
    private readonly logger;
    private key;
    constructor();
    private loadOrGenerateKey;
    encrypt(plainText: string): string;
    decrypt(cipherPayload: string): string;
    maskToken(token?: string | null): string;
}
