import { Request, Response } from 'express';
import { LinksService } from '../services/links.service';
import { EncryptionService } from '../services/encryption.service';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { AuthenticatedRequest, ApiResponse } from '../types';
import { prisma } from '../config/database';

export const getUserLinks = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const links = await LinksService.getUserLinks(req.user.userId);

  const response: ApiResponse = {
    success: true,
    data: { links },
  };

  res.status(200).json(response);
});

export const createPaymentLink = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { username, displayName, bio, commitmentHash } = req.body;

  try {
    const result = await LinksService.createPaymentLink({
      username,
      displayName,
      bio,
      walletAddress: req.user.walletAddress,
      commitmentHash,
    });

    const response: ApiResponse = {
      success: true,
      data: result,
    };

    res.status(201).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to create payment link',
      400,
      'LINK_CREATION_FAILED'
    );
  }
});

export const getPublicLinkInfo = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const { username } = req.params;

  try {
    const linkInfo = await LinksService.getPublicLinkInfo(username);

    const response: ApiResponse = {
      success: true,
      data: linkInfo,
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      'Payment link not found',
      404,
      'LINK_NOT_FOUND'
    );
  }
});

export const confirmLinkCreation = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = req.params;
  const { transactionId } = req.body;

  try {
    await LinksService.confirmLinkCreation(id, transactionId);

    const response: ApiResponse = {
      success: true,
      data: { message: 'Payment link confirmed successfully' },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to confirm payment link',
      400,
      'LINK_CONFIRMATION_FAILED'
    );
  }
});

export const updateLink = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = req.params;
  const { displayName, bio } = req.body;

  try {
    await LinksService.updateLink(id, req.user.userId, { displayName, bio });

    const response: ApiResponse = {
      success: true,
      data: { message: 'Payment link updated successfully' },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to update payment link',
      400,
      'LINK_UPDATE_FAILED'
    );
  }
});

export const deactivateLink = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = req.params;

  try {
    await LinksService.deactivateLink(id, req.user.userId);

    const response: ApiResponse = {
      success: true,
      data: { message: 'Payment link deactivated successfully' },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to deactivate payment link',
      400,
      'LINK_DEACTIVATION_FAILED'
    );
  }
});

export const getLinkStats = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = req.params;

  try {
    const stats = await LinksService.getLinkStats(id, req.user.userId);

    const response: ApiResponse = {
      success: true,
      data: {
        ...stats,
        totalReceived: stats.totalReceived.toString(),
        averagePayment: stats.averagePayment.toString(),
      },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to get link stats',
      400,
      'STATS_FETCH_FAILED'
    );
  }
});

/**
 * Quick create payment link (simplified auth for hackathon demo)
 * Accepts signature directly without pre-authentication
 */
export const quickCreateLink = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const { username, displayName, bio, walletAddress, signature, message } = req.body;

  // Validate required fields
  if (!username || !walletAddress || !signature || !message) {
    throw new AppError('Missing required fields', 400, 'VALIDATION_ERROR');
  }

  // Validate Aleo address format
  if (!/^aleo1[a-z0-9]{58}$/.test(walletAddress)) {
    throw new AppError('Invalid Aleo address format', 400, 'INVALID_ADDRESS');
  }

  // Validate signature format (accept both Aleo 'sign1' format and hex format)
  const isAleoSignature = signature.startsWith('sign1') && signature.length >= 100;
  const isHexSignature = /^[a-f0-9]+$/i.test(signature) && signature.length >= 64;

  if (!isAleoSignature && !isHexSignature) {
    throw new AppError('Invalid signature format', 400, 'INVALID_SIGNATURE');
  }

  // Validate username format
  if (!/^[a-zA-Z][a-zA-Z0-9_]{2,29}$/.test(username)) {
    throw new AppError('Invalid username format (3-30 chars, start with letter)', 400, 'INVALID_USERNAME');
  }

  try {
    // Check username availability
    const existingLink = await prisma.paymentLink.findUnique({
      where: { username },
    });

    if (existingLink) {
      throw new AppError('Username already taken', 400, 'USERNAME_TAKEN');
    }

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

    // Generate commitment hash and other required fields
    const secret = EncryptionService.generateLinkSecret();
    const encryptedRecipientAddress = EncryptionService.encryptToString(walletAddress);
    const linkIdOnChain = EncryptionService.hash(`${username}:${Date.now()}`);
    const commitmentHash = EncryptionService.generateCommitment(secret, walletAddress);

    // Create payment link
    const paymentLink = await prisma.paymentLink.create({
      data: {
        userId: user.id,
        username,
        displayName: displayName || username,
        bio: bio || null,
        linkIdOnChain,
        commitmentHash,
        encryptedRecipientAddress,
        secret,
        isActive: true, // Active immediately for demo
      },
    });

    const response: ApiResponse = {
      success: true,
      data: {
        id: paymentLink.id,
        username: paymentLink.username,
        displayName: paymentLink.displayName,
        bio: paymentLink.bio,
        linkUrl: `/pay/${paymentLink.username}`,
        createdAt: paymentLink.createdAt,
      },
    };

    res.status(201).json(response);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to create payment link',
      400,
      'LINK_CREATION_FAILED'
    );
  }
});
