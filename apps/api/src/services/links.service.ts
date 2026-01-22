import { prisma } from '../config/database';
import { EncryptionService } from './encryption.service';
import { AleoService } from './aleo.service';
import { CreateLinkData, PublicLinkInfo } from '../types';

export class LinksService {
  /**
   * Create a new payment link
   */
  static async createPaymentLink(data: CreateLinkData): Promise<{
    id: string;
    username: string;
    displayName: string;
    linkIdOnChain: string;
    secret: string;
    transaction: any;
  }> {
    // Check username availability
    const existing = await prisma.paymentLink.findUnique({
      where: { username: data.username },
    });

    if (existing) {
      throw new Error('Username already taken');
    }

    // Generate secret and encrypt recipient address
    const secret = EncryptionService.generateLinkSecret();
    const encryptedAddress = EncryptionService.encryptToString(data.walletAddress);

    // Generate on-chain link ID
    const linkIdOnChain = EncryptionService.hash(`${data.username}:${Date.now()}`);

    // Verify commitment hash
    const expectedCommitment = EncryptionService.generateCommitment(
      secret,
      data.walletAddress
    );

    if (data.commitmentHash !== expectedCommitment) {
      throw new Error('Invalid commitment hash');
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { walletAddress: data.walletAddress },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Create payment link in database (pending on-chain confirmation)
    const paymentLink = await prisma.paymentLink.create({
      data: {
        userId: user.id,
        username: data.username,
        displayName: data.displayName,
        bio: data.bio,
        linkIdOnChain,
        commitmentHash: data.commitmentHash,
        encryptedRecipientAddress: encryptedAddress,
        secret,
        isActive: false, // Will be activated after on-chain confirmation
      },
    });

    // Build transaction for on-chain registration
    const transaction = AleoService.buildCreateLinkTransaction(
      data.walletAddress,
      data.username,
      data.commitmentHash
    );

    return {
      id: paymentLink.id,
      username: paymentLink.username,
      displayName: paymentLink.displayName,
      linkIdOnChain,
      secret,
      transaction,
    };
  }

  /**
   * Confirm payment link creation on-chain
   */
  static async confirmLinkCreation(
    linkId: string,
    transactionId: string
  ): Promise<void> {
    const link = await prisma.paymentLink.findUnique({
      where: { id: linkId },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    if (link.isActive) {
      throw new Error('Payment link already active');
    }

    // Verify transaction on-chain
    const verification = await AleoService.verifyTransaction(transactionId);

    if (!verification.confirmed) {
      throw new Error('Transaction not confirmed on-chain');
    }

    // Activate the link
    await prisma.paymentLink.update({
      where: { id: linkId },
      data: { isActive: true },
    });
  }

  /**
   * Get user's payment links
   */
  static async getUserLinks(userId: string): Promise<any[]> {
    const links = await prisma.paymentLink.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        linkIdOnChain: true,
        isActive: true,
        totalReceived: true,
        paymentCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return links;
  }

  /**
   * Get public link information by username
   */
  static async getPublicLinkInfo(username: string): Promise<PublicLinkInfo> {
    const link = await prisma.paymentLink.findUnique({
      where: { username },
      select: {
        username: true,
        displayName: true,
        bio: true,
        linkIdOnChain: true,
        paymentCount: true,
        isActive: true,
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    return link;
  }

  /**
   * Get link by ID with full details (authenticated)
   */
  static async getLinkById(linkId: string, userId: string): Promise<any> {
    const link = await prisma.paymentLink.findFirst({
      where: {
        id: linkId,
        userId,
      },
      include: {
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    return link;
  }

  /**
   * Update payment link
   */
  static async updateLink(
    linkId: string,
    userId: string,
    updates: {
      displayName?: string;
      bio?: string;
    }
  ): Promise<void> {
    const link = await prisma.paymentLink.findFirst({
      where: {
        id: linkId,
        userId,
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    await prisma.paymentLink.update({
      where: { id: linkId },
      data: updates,
    });
  }

  /**
   * Deactivate payment link
   */
  static async deactivateLink(linkId: string, userId: string): Promise<void> {
    const link = await prisma.paymentLink.findFirst({
      where: {
        id: linkId,
        userId,
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    await prisma.paymentLink.update({
      where: { id: linkId },
      data: { isActive: false },
    });
  }

  /**
   * Reactivate payment link
   */
  static async reactivateLink(linkId: string, userId: string): Promise<void> {
    const link = await prisma.paymentLink.findFirst({
      where: {
        id: linkId,
        userId,
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    await prisma.paymentLink.update({
      where: { id: linkId },
      data: { isActive: true },
    });
  }

  /**
   * Check username availability
   */
  static async checkUsernameAvailability(username: string): Promise<boolean> {
    // Validate username format
    if (!this.isValidUsername(username)) {
      throw new Error('Invalid username format');
    }

    const existing = await prisma.paymentLink.findUnique({
      where: { username },
    });

    return !existing;
  }

  /**
   * Validate username format
   */
  private static isValidUsername(username: string): boolean {
    // 3-30 characters, alphanumeric and underscores only, must start with letter
    const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{2,29}$/;
    return usernameRegex.test(username);
  }

  /**
   * Get link statistics
   */
  static async getLinkStats(linkId: string, userId: string): Promise<{
    totalReceived: bigint;
    paymentCount: number;
    lastPaymentAt?: Date;
    averagePayment: bigint;
  }> {
    const link = await prisma.paymentLink.findFirst({
      where: {
        id: linkId,
        userId,
      },
      include: {
        payments: {
          where: { status: 'CONFIRMED' },
          orderBy: { confirmedAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    const averagePayment = link.paymentCount > 0
      ? link.totalReceived / BigInt(link.paymentCount)
      : BigInt(0);

    return {
      totalReceived: link.totalReceived,
      paymentCount: link.paymentCount,
      lastPaymentAt: link.payments[0]?.confirmedAt,
      averagePayment,
    };
  }
}

export default LinksService;
