import { prisma } from '../config/database';
import { AleoService } from './aleo.service';
import { EncryptionService } from './encryption.service';
import { InitiatePaymentData, ConfirmPaymentData, PaymentHistory } from '../types';

export class PaymentsService {
  /**
   * Prepare a payment - returns recipient info for the sender's wallet
   */
  static async preparePayment(data: {
    linkId: string;
    amount: number;
    note?: string;
  }): Promise<{
    paymentId: string;
    encryptedRecipient: string;
    linkIdOnChain: string;
    expiresAt: Date;
  }> {
    // Get payment link by ID, username, or linkIdOnChain
    let link = await prisma.paymentLink.findUnique({
      where: { id: data.linkId },
    });

    // If not found by ID, try by username
    if (!link) {
      link = await prisma.paymentLink.findUnique({
        where: { username: data.linkId },
      });
    }

    // If not found by username, try by linkIdOnChain
    if (!link) {
      link = await prisma.paymentLink.findUnique({
        where: { linkIdOnChain: data.linkId },
      });
    }

    if (!link) {
      throw new Error('Payment link not found');
    }

    if (!link.isActive) {
      throw new Error('Payment link is not active');
    }

    // Validate amount
    if (data.amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Generate unique payment ID
    const paymentId = EncryptionService.hash(
      `${link.id}:${Date.now()}:${Math.random()}`
    );

    // Convert amount from Aleo to microcredits (1 Aleo = 1,000,000 microcredits)
    const amountInMicrocredits = BigInt(Math.floor(data.amount * 1_000_000));

    // Create payment record in INITIATED state
    await prisma.payment.create({
      data: {
        linkId: link.id,
        paymentId,
        amount: amountInMicrocredits,
        senderAddressHash: 'pending', // Will be updated on confirm
        encryptedNote: data.note,
        status: 'INITIATED',
      },
    });

    // Payment expires in 30 minutes
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    // Decrypt the recipient address for the transfer
    const recipientAddress = EncryptionService.decryptFromString(link.encryptedRecipientAddress);

    return {
      paymentId,
      recipientAddress, // Decrypted address for on-chain transfer
      encryptedRecipient: link.encryptedRecipientAddress, // Keep for backward compatibility
      linkIdOnChain: link.linkIdOnChain,
      expiresAt,
    };
  }

  /**
   * Initiate a new payment
   */
  static async initiatePayment(data: InitiatePaymentData): Promise<{
    paymentId: string;
    transaction: any;
    expiresAt: Date;
  }> {
    // Get payment link
    const link = await prisma.paymentLink.findUnique({
      where: { id: data.linkId },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    if (!link.isActive) {
      throw new Error('Payment link is not active');
    }

    // Validate amount
    if (data.amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Generate unique payment ID
    const paymentId = EncryptionService.hash(
      `${data.linkId}:${data.senderAddressHash}:${Date.now()}`
    );

    // Encrypt note if provided
    let encryptedNote: string | undefined;
    if (data.encryptedNote) {
      encryptedNote = data.encryptedNote;
    }

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        linkId: data.linkId,
        paymentId,
        amount: data.amount,
        senderAddressHash: data.senderAddressHash,
        encryptedNote,
        status: 'INITIATED',
      },
    });

    // Build transaction
    const transaction = AleoService.buildSendPaymentTransaction(
      link.linkIdOnChain,
      data.amount,
      data.senderAddressHash,
      encryptedNote
    );

    // Payment expires in 30 minutes
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    return {
      paymentId: payment.paymentId,
      transaction,
      expiresAt,
    };
  }

  /**
   * Confirm payment after on-chain transaction
   */
  static async confirmPayment(data: ConfirmPaymentData): Promise<void> {
    const payment = await prisma.payment.findUnique({
      where: { paymentId: data.paymentId },
      include: { paymentLink: true },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (payment.status === 'CONFIRMED') {
      throw new Error('Payment already confirmed');
    }

    if (payment.status === 'EXPIRED') {
      throw new Error('Payment has expired');
    }

    // Verify link ID matches
    if (payment.paymentLink.linkIdOnChain !== data.linkIdOnChain) {
      throw new Error('Link ID mismatch');
    }

    // Update payment status to pending
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'PENDING',
        transactionId: data.transactionId,
      },
    });

    // Verify transaction on-chain
    const verification = await AleoService.verifyTransaction(data.transactionId);

    if (!verification.confirmed) {
      // Keep as pending, will be verified by background job
      return;
    }

    // Confirm payment and update link stats
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'CONFIRMED',
          confirmedAt: new Date(),
        },
      }),
      prisma.paymentLink.update({
        where: { id: payment.linkId },
        data: {
          totalReceived: {
            increment: payment.amount,
          },
          paymentCount: {
            increment: 1,
          },
        },
      }),
    ]);
  }

  /**
   * Get payment history for a link
   */
  static async getPaymentHistory(
    linkId: string,
    userId: string,
    options: {
      page?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<{
    payments: PaymentHistory[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    // Verify link ownership
    const link = await prisma.paymentLink.findFirst({
      where: {
        id: linkId,
        userId,
      },
    });

    if (!link) {
      throw new Error('Payment link not found');
    }

    const page = options.page || 1;
    const limit = options.limit || 20;
    const offset = (page - 1) * limit;

    const where: any = { linkId };
    if (options.status) {
      where.status = options.status;
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
        select: {
          id: true,
          amount: true,
          senderAddressHash: true,
          status: true,
          createdAt: true,
          confirmedAt: true,
          transactionId: true,
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get payment details by payment ID
   */
  static async getPaymentById(
    paymentId: string,
    userId: string
  ): Promise<any> {
    const payment = await prisma.payment.findUnique({
      where: { paymentId },
      include: {
        paymentLink: {
          select: {
            userId: true,
            username: true,
            displayName: true,
          },
        },
      },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    // Verify ownership
    if (payment.paymentLink.userId !== userId) {
      throw new Error('Unauthorized');
    }

    return payment;
  }

  /**
   * Mark expired payments
   */
  static async markExpiredPayments(): Promise<number> {
    const expiryTime = new Date(Date.now() - 30 * 60 * 1000);

    const result = await prisma.payment.updateMany({
      where: {
        status: 'INITIATED',
        createdAt: {
          lt: expiryTime,
        },
      },
      data: {
        status: 'EXPIRED',
      },
    });

    return result.count;
  }

  /**
   * Verify pending payments (background job)
   */
  static async verifyPendingPayments(): Promise<void> {
    const pendingPayments = await prisma.payment.findMany({
      where: {
        status: 'PENDING',
        transactionId: { not: null },
      },
      include: { paymentLink: true },
    });

    for (const payment of pendingPayments) {
      try {
        if (!payment.transactionId) continue;

        const verification = await AleoService.verifyTransaction(
          payment.transactionId
        );

        if (verification.confirmed) {
          // Confirm payment
          await prisma.$transaction([
            prisma.payment.update({
              where: { id: payment.id },
              data: {
                status: 'CONFIRMED',
                confirmedAt: new Date(),
              },
            }),
            prisma.paymentLink.update({
              where: { id: payment.linkId },
              data: {
                totalReceived: {
                  increment: payment.amount,
                },
                paymentCount: {
                  increment: 1,
                },
              },
            }),
          ]);
        } else if (verification.status === 'rejected' || verification.status === 'failed') {
          // Mark as failed
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'FAILED' },
          });
        }
      } catch (error) {
        console.error(`Failed to verify payment ${payment.id}:`, error);
      }
    }
  }

  /**
   * Get payment statistics for a user
   */
  static async getUserPaymentStats(userId: string): Promise<{
    totalReceived: bigint;
    totalPayments: number;
    activeLinks: number;
    last24Hours: {
      payments: number;
      amount: bigint;
    };
  }> {
    const links = await prisma.paymentLink.findMany({
      where: { userId },
      select: {
        id: true,
        isActive: true,
        totalReceived: true,
        paymentCount: true,
      },
    });

    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const recentPayments = await prisma.payment.aggregate({
      where: {
        linkId: { in: links.map(l => l.id) },
        status: 'CONFIRMED',
        confirmedAt: { gte: last24Hours },
      },
      _count: true,
      _sum: { amount: true },
    });

    return {
      totalReceived: links.reduce((sum, link) => sum + link.totalReceived, BigInt(0)),
      totalPayments: links.reduce((sum, link) => sum + link.paymentCount, 0),
      activeLinks: links.filter(l => l.isActive).length,
      last24Hours: {
        payments: recentPayments._count,
        amount: recentPayments._sum.amount || BigInt(0),
      },
    };
  }
}

export default PaymentsService;
