import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

export const createApp = (): Application => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration - allow all origins in development
  const corsOrigins = config.isDevelopment
    ? ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3006']
    : config.cors.origin;

  app.use(cors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging in development
  if (config.isDevelopment) {
    app.use((req, _res, next) => {
      console.log(`${req.method} ${req.path}`, {
        body: req.body,
        query: req.query,
      });
      next();
    });
  }

  // API routes
  app.use(`/api/${config.apiVersion}`, routes);

  // Root health check
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        message: 'AnonPay Express API',
        version: config.apiVersion,
        status: 'running',
      },
    });
  });

  // 404 handler
  app.use(notFoundHandler);

  // Error handler
  app.use(errorHandler);

  return app;
};

export default createApp;
