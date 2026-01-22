import { Router } from 'express';
import { z } from 'zod';
import * as usernameController from '../controllers/username.controller';
import { validateBody, validateParams, schemas } from '../middleware/validate.middleware';

const router = Router();

const usernameParamSchema = z.object({
  username: schemas.username,
});

const reserveUsernameSchema = z.object({
  username: schemas.username,
});

router.get(
  '/check/:username',
  validateParams(usernameParamSchema),
  usernameController.checkUsername
);

router.post(
  '/reserve',
  validateBody(reserveUsernameSchema),
  usernameController.reserveUsername
);

export default router;
