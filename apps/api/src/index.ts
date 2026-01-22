import { createApp } from './app';
import { config } from './config/env';
import { checkDatabaseConnection, disconnectDatabase } from './config/database';

const startServer = async (): Promise<void> => {
  try {
    // Check database connection
    console.log('Checking database connection...');
    const dbConnected = await checkDatabaseConnection();

    if (!dbConnected) {
      console.error('Failed to connect to database');
      process.exit(1);
    }

    console.log('Database connection successful');

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      console.log('');
      console.log('==================================');
      console.log('  AnonPay Express API');
      console.log('==================================');
      console.log(`Environment: ${config.nodeEnv}`);
      console.log(`Port: ${config.port}`);
      console.log(`API Version: ${config.apiVersion}`);
      console.log(`URL: http://localhost:${config.port}`);
      console.log(`API Base: http://localhost:${config.port}/api/${config.apiVersion}`);
      console.log(`Health: http://localhost:${config.port}/api/${config.apiVersion}/health`);
      console.log('==================================');
      console.log('');
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string): Promise<void> => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        console.log('HTTP server closed');

        try {
          await disconnectDatabase();
          console.log('Database connection closed');
          process.exit(0);
        } catch (error) {
          console.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
