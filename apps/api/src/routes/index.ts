import { Router } from 'express';
import authRoutes from './auth.routes';
import linksRoutes from './links.routes';
import paymentsRoutes from './payments.routes';
import usernameRoutes from './username.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/links', linksRoutes);
router.use('/payments', paymentsRoutes);
router.use('/username', usernameRoutes);

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

export default router;
