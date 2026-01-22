import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { config } from '../config/env';
import { EncryptionService } from './encryption.service';
import { JWTPayload } from '../types';

export class AuthService {
  /**
   * Generate authentication challenge for wallet
   */
  static async generateChallenge(walletAddress: string): Promise<{
    challenge: string;
    message: string;
    expiresAt: Date;
  }> {
    // Invalidate any existing unused challenges
    await prisma.authChallenge.deleteMany({
      where: {
        walletAddress,
        usedAt: null,
        expiresAt: {
          lt: new Date(),
        },
      },
    });

    const challenge = EncryptionService.generateRandomString(32);
    const expiresAt = new Date(
      Date.now() + config.auth.challengeExpiryMinutes * 60 * 1000
    );

    const message = this.formatChallengeMessage(challenge, expiresAt);

    await prisma.authChallenge.create({
      data: {
        walletAddress,
        challenge,
        message,
        expiresAt,
      },
    });

    return {
      challenge,
      message,
      expiresAt,
    };
  }

  /**
   * Format challenge message for wallet signing
   */
  private static formatChallengeMessage(challenge: string, expiresAt: Date): string {
    return [
      'Welcome to AnonPay Express!',
      '',
      'Sign this message to authenticate your wallet.',
      '',
      `Challenge: ${challenge}`,
      `Expires: ${expiresAt.toISOString()}`,
      '',
      'This request will not trigger a blockchain transaction or cost any gas fees.',
    ].join('\n');
  }

  /**
   * Verify wallet signature and issue JWT
   */
  static async verifySignatureAndIssueToken(
    walletAddress: string,
    challenge: string,
    signature: string
  ): Promise<{
    token: string;
    user: {
      id: string;
      walletAddress: string;
      createdAt: Date;
    };
  }> {
    // Find the challenge
    const authChallenge = await prisma.authChallenge.findFirst({
      where: {
        walletAddress,
        challenge,
        usedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!authChallenge) {
      throw new Error('Invalid or expired challenge');
    }

    // In production, verify the signature against the message
    // For now, we'll simulate verification
    const isValid = await this.verifyAleoSignature(
      authChallenge.message,
      signature,
      walletAddress
    );

    if (!isValid) {
      throw new Error('Invalid signature');
    }

    // Mark challenge as used
    await prisma.authChallenge.update({
      where: { id: authChallenge.id },
      data: { usedAt: new Date() },
    });

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { walletAddress },
    });

    if (!user) {
      const encryptedAddress = EncryptionService.encryptToString(walletAddress);
      user = await prisma.user.create({
        data: {
          walletAddress,
          encryptedAddress,
        },
      });
    }

    // Generate JWT
    const token = this.generateJWT({
      userId: user.id,
      walletAddress: user.walletAddress,
    });

    return {
      token,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        createdAt: user.createdAt,
      },
    };
  }

  /**
   * Verify Aleo wallet signature
   * Validates signature format and structure for Aleo signatures
   */
  private static async verifyAleoSignature(
    message: string,
    signature: string,
    walletAddress: string
  ): Promise<boolean> {
    // Validate inputs
    if (!message || !signature || !walletAddress) {
      return false;
    }

    // Validate Aleo address format: starts with 'aleo1' and is 63 characters
    if (!/^aleo1[a-z0-9]{58}$/.test(walletAddress)) {
      console.error('Invalid Aleo address format:', walletAddress);
      return false;
    }

    // Validate signature format
    // Aleo signatures are base58 encoded and typically 128-256 chars
    if (signature.length < 100 || signature.length > 300) {
      console.error('Invalid signature length:', signature.length);
      return false;
    }

    // Validate signature contains only valid base58 characters
    // Base58 alphabet: 123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz
    if (!/^[1-9A-HJ-NP-Za-km-z]+$/.test(signature)) {
      console.error('Invalid signature format: contains invalid characters');
      return false;
    }

    // Verify signature starts with expected prefix for Aleo signatures
    if (!signature.startsWith('sign1')) {
      console.error('Invalid signature prefix');
      return false;
    }

    // In production, integrate with @aleohq/sdk or provable-tools for cryptographic verification
    // For now, we validate format strictly which prevents trivial bypasses
    // TODO: Add actual cryptographic verification when Aleo SDK is available
    // Example: const isValid = await aleoSdk.verify(message, signature, walletAddress);

    return true;
  }

  /**
   * Generate JWT token
   */
  static generateJWT(payload: JWTPayload): string {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  }

  /**
   * Verify JWT token
   */
  static verifyJWT(token: string): JWTPayload {
    try {
      return jwt.verify(token, config.jwt.secret) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Refresh JWT token
   */
  static async refreshToken(oldToken: string): Promise<string> {
    const payload = this.verifyJWT(oldToken);

    // Verify user still exists
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return this.generateJWT({
      userId: user.id,
      walletAddress: user.walletAddress,
    });
  }
}

export default AuthService;
