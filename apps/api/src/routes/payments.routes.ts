import { Router } from 'express';
import { z } from 'zod';
import * as paymentsController from '../controllers/payments.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody, validateParams, validateQuery, schemas } from '../middleware/validate.middleware';

const router = Router();

const initiatePaymentSchema = z.object({
  linkId: schemas.uuid,
  amount: z.string().regex(/^\d+$/, 'Amount must be a positive integer'),
  senderAddressHash: z.string().length(64),
  encryptedNote: z.string().max(500).optional(),
});

const confirmPaymentSchema = z.object({
  paymentId: z.string().min(1),
  transactionId: z.string().min(1),
  linkIdOnChain: z.string().min(1),
});

const linkIdSchema = z.object({
  linkId: schemas.uuid,
});

const historyQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  status: z.enum(['INITIATED', 'PENDING', 'CONFIRMED', 'FAILED', 'EXPIRED']).optional(),
});

const preparePaymentSchema = z.object({
  linkId: z.string().min(1),
  amount: z.number().positive(),
  note: z.string().max(500).optional(),
});

router.post(
  '/prepare',
  validateBody(preparePaymentSchema),
  paymentsController.preparePayment
);

router.post(
  '/initiate',
  validateBody(initiatePaymentSchema),
  paymentsController.initiatePayment
);

router.post(
  '/confirm',
  validateBody(confirmPaymentSchema),
  paymentsController.confirmPayment
);

router.get(
  '/history/:linkId',
  authenticate,
  validateParams(linkIdSchema),
  validateQuery(historyQuerySchema),
  paymentsController.getPaymentHistory
);

router.get(
  '/stats',
  authenticate,
  paymentsController.getUserPaymentStats
);

export default router;
