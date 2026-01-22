import crypto from 'crypto';
import { config } from '../config/env';
import { EncryptedData } from '../types';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const ENCRYPTION_KEY = Buffer.from(config.encryption.key, 'utf-8');

export class EncryptionService {
  /**
   * Encrypt data using AES-256-GCM
   */
  static encrypt(plaintext: string): EncryptedData {
    try {
      const iv = crypto.randomBytes(IV_LENGTH);
      const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const authTag = cipher.getAuthTag();

      return {
        encryptedData: encrypted,
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt data using AES-256-GCM
   */
  static decrypt(encryptedData: EncryptedData): string {
    try {
      const iv = Buffer.from(encryptedData.iv, 'hex');
      const authTag = Buffer.from(encryptedData.authTag, 'hex');
      const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * Encrypt and combine into a single string for database storage
   */
  static encryptToString(plaintext: string): string {
    const encrypted = this.encrypt(plaintext);
    return JSON.stringify(encrypted);
  }

  /**
   * Decrypt from database string format
   */
  static decryptFromString(encryptedString: string): string {
    try {
      const encryptedData: EncryptedData = JSON.parse(encryptedString);
      return this.decrypt(encryptedData);
    } catch (error) {
      console.error('Failed to parse encrypted data:', error);
      throw new Error('Invalid encrypted data format');
    }
  }

  /**
   * Generate a cryptographically secure random string
   */
  static generateRandomString(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate a secure secret key for payment links
   */
  static generateLinkSecret(): string {
    return this.generateRandomString(32);
  }

  /**
   * Hash data using SHA-256
   */
  static hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generate a commitment hash for privacy
   */
  static generateCommitment(secret: string, walletAddress: string): string {
    const data = `${secret}:${walletAddress}`;
    return this.hash(data);
  }

  /**
   * Verify a commitment hash
   */
  static verifyCommitment(
    commitment: string,
    secret: string,
    walletAddress: string
  ): boolean {
    if (!commitment || !secret || !walletAddress) {
      return false;
    }

    const expectedCommitment = this.generateCommitment(secret, walletAddress);

    // Ensure buffers have same length before timing-safe comparison
    const commitmentBuffer = Buffer.from(commitment);
    const expectedBuffer = Buffer.from(expectedCommitment);

    if (commitmentBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(commitmentBuffer, expectedBuffer);
  }
}

export default EncryptionService;
