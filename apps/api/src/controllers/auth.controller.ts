import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { ApiResponse } from '../types';

export const generateChallenge = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { walletAddress } = req.body;

  const result = await AuthService.generateChallenge(walletAddress);

  const response: ApiResponse = {
    success: true,
    data: result,
  };

  res.status(200).json(response);
});

export const verifySignature = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { walletAddress, challenge, signature } = req.body;

  try {
    const result = await AuthService.verifySignatureAndIssueToken(
      walletAddress,
      challenge,
      signature
    );

    const response: ApiResponse = {
      success: true,
      data: result,
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Authentication failed',
      401,
      'AUTH_FAILED'
    );
  }
});

export const refreshToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { token } = req.body;

  try {
    const newToken = await AuthService.refreshToken(token);

    const response: ApiResponse = {
      success: true,
      data: { token: newToken },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      'Token refresh failed',
      401,
      'TOKEN_REFRESH_FAILED'
    );
  }
});
