import { Router } from 'express';
import { z } from 'zod';
import * as authController from '../controllers/auth.controller';
import { validateBody, schemas } from '../middleware/validate.middleware';

const router = Router();

const challengeSchema = z.object({
  walletAddress: schemas.walletAddress,
});

const verifySchema = z.object({
  walletAddress: schemas.walletAddress,
  challenge: z.string().min(1),
  signature: z.string().min(1),
});

const refreshSchema = z.object({
  token: z.string().min(1),
});

router.post(
  '/challenge',
  validateBody(challengeSchema),
  authController.generateChallenge
);

router.post(
  '/verify',
  validateBody(verifySchema),
  authController.verifySignature
);

router.post(
  '/refresh',
  validateBody(refreshSchema),
  authController.refreshToken
);

export default router;
