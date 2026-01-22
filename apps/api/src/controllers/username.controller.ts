import { Request, Response } from 'express';
import { LinksService } from '../services/links.service';
import { AppError, asyncHandler } from '../middleware/error.middleware';
import { ApiResponse } from '../types';

export const checkUsername = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const { username } = req.params;

  try {
    const isAvailable = await LinksService.checkUsernameAvailability(username);

    const response: ApiResponse = {
      success: true,
      data: {
        username,
        available: isAvailable,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    throw new AppError(
      error instanceof Error ? error.message : 'Invalid username',
      400,
      'INVALID_USERNAME'
    );
  }
});

export const reserveUsername = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const { username } = req.body;

  try {
    const isAvailable = await LinksService.checkUsernameAvailability(username);

    if (!isAvailable) {
      throw new AppError('Username already taken', 409, 'USERNAME_TAKEN');
    }

    const response: ApiResponse = {
      success: true,
      data: {
        username,
        available: true,
        message: 'Username is available',
      },
    };

    res.status(200).json(response);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      error instanceof Error ? error.message : 'Failed to check username',
      400,
      'USERNAME_CHECK_FAILED'
    );
  }
});
