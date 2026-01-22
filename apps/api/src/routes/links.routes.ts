import { Router } from 'express';
import { z } from 'zod';
import * as linksController from '../controllers/links.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody, validateParams, schemas } from '../middleware/validate.middleware';

const router = Router();

const createLinkSchema = z.object({
  username: schemas.username,
  displayName: schemas.displayName,
  bio: schemas.bio,
  commitmentHash: z.string().length(64),
});

const quickCreateSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z][a-zA-Z0-9_]{2,29}$/),
  displayName: z.string().max(50).optional(),
  bio: z.string().max(200).optional(),
  walletAddress: z.string().regex(/^aleo1[a-z0-9]{58}$/),
  signature: z.string().min(64), // Accept both hex (64+ chars) and sign1 format (100+ chars)
  message: z.string().min(1),
});

const updateLinkSchema = z.object({
  displayName: schemas.displayName.optional(),
  bio: schemas.bio,
});

const confirmLinkSchema = z.object({
  transactionId: z.string().min(1),
});

const linkIdSchema = z.object({
  id: schemas.uuid,
});

const usernameSchema = z.object({
  username: schemas.username,
});

router.get(
  '/',
  authenticate,
  linksController.getUserLinks
);

router.post(
  '/',
  authenticate,
  validateBody(createLinkSchema),
  linksController.createPaymentLink
);

// Simplified quick-create for hackathon demo (no pre-auth required)
router.post(
  '/quick-create',
  validateBody(quickCreateSchema),
  linksController.quickCreateLink
);

router.get(
  '/:username/public',
  validateParams(usernameSchema),
  linksController.getPublicLinkInfo
);

router.patch(
  '/:id/confirm',
  authenticate,
  validateParams(linkIdSchema),
  validateBody(confirmLinkSchema),
  linksController.confirmLinkCreation
);

router.patch(
  '/:id',
  authenticate,
  validateParams(linkIdSchema),
  validateBody(updateLinkSchema),
  linksController.updateLink
);

router.delete(
  '/:id',
  authenticate,
  validateParams(linkIdSchema),
  linksController.deactivateLink
);

router.get(
  '/:id/stats',
  authenticate,
  validateParams(linkIdSchema),
  linksController.getLinkStats
);

export default router;
