import { Response } from 'express';
import { PaymentsService } from '../services/payments.service';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { AuthenticatedRequest, ApiResponse } from '../types';

export const preparePayment = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const { linkId, amount, note } = req.body;

  try {
    const result = await PaymentsService.preparePayment({
      linkId,
      amount: Number(amount),
      note,
    });

    const response: ApiResponse = {
      success: true,
      data: result,
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to prepare payment',
      400,
      'PAYMENT_PREPARATION_FAILED'
    );
  }
});

export const initiatePayment = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const { linkId, amount, senderAddressHash, encryptedNote } = req.body;

  try {
    const result = await PaymentsService.initiatePayment({
      linkId,
      amount: BigInt(amount),
      senderAddressHash,
      encryptedNote,
    });

    const response: ApiResponse = {
      success: true,
      data: result,
    };

    res.status(201).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to initiate payment',
      400,
      'PAYMENT_INITIATION_FAILED'
    );
  }
});

export const confirmPayment = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const { paymentId, transactionId, linkIdOnChain } = req.body;

  try {
    await PaymentsService.confirmPayment({
      paymentId,
      transactionId,
      linkIdOnChain,
    });

    const response: ApiResponse = {
      success: true,
      data: { message: 'Payment confirmed successfully' },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to confirm payment',
      400,
      'PAYMENT_CONFIRMATION_FAILED'
    );
  }
});

export const getPaymentHistory = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { linkId } = req.params;
  const { page, limit, status } = req.query;

  try {
    const result = await PaymentsService.getPaymentHistory(
      linkId,
      req.user.userId,
      {
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        status: status as string | undefined,
      }
    );

    // Convert BigInt to string for JSON serialization
    const serializedPayments = result.payments.map(p => ({
      ...p,
      amount: p.amount.toString(),
    }));

    const response: ApiResponse = {
      success: true,
      data: {
        payments: serializedPayments,
        pagination: result.pagination,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to fetch payment history',
      400,
      'HISTORY_FETCH_FAILED'
    );
  }
});

export const getUserPaymentStats = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  try {
    const stats = await PaymentsService.getUserPaymentStats(req.user.userId);

    const response: ApiResponse = {
      success: true,
      data: {
        ...stats,
        totalReceived: stats.totalReceived.toString(),
        last24Hours: {
          payments: stats.last24Hours.payments,
          amount: stats.last24Hours.amount.toString(),
        },
      },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to fetch payment stats',
      400,
      'STATS_FETCH_FAILED'
    );
  }
});
