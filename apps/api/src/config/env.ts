import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  API_VERSION: z.string().default('v1'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  ENCRYPTION_KEY: z.string().length(32, 'ENCRYPTION_KEY must be exactly 32 characters'),

  ALEO_RPC_URL: z.string().url().default('https://api.explorer.aleo.org/v1'),
  ALEO_NETWORK: z.enum(['testnet3', 'mainnet']).default('testnet3'),
  ALEO_PROGRAM_ID: z.string().default('anonpay_express.aleo'),

  CORS_ORIGIN: z.string().default('http://localhost:3000'),

  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),

  AUTH_CHALLENGE_EXPIRY_MINUTES: z.string().transform(Number).default('5'),
  USERNAME_RESERVE_EXPIRY_MINUTES: z.string().transform(Number).default('10'),
});

type EnvConfig = z.infer<typeof envSchema>;

let env: EnvConfig;

try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('Environment validation failed:');
    error.errors.forEach((err) => {
      console.error(`  ${err.path.join('.')}: ${err.message}`);
    });
    process.exit(1);
  }
  throw error;
}

export const config = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  apiVersion: env.API_VERSION,
  isDevelopment: env.NODE_ENV === 'development',
  isProduction: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',

  database: {
    url: env.DATABASE_URL,
  },

  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
  },

  encryption: {
    key: env.ENCRYPTION_KEY,
  },

  aleo: {
    rpcUrl: env.ALEO_RPC_URL,
    network: env.ALEO_NETWORK,
    programId: env.ALEO_PROGRAM_ID,
  },

  cors: {
    origin: env.CORS_ORIGIN.split(',').map(o => o.trim()),
  },

  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  },

  auth: {
    challengeExpiryMinutes: env.AUTH_CHALLENGE_EXPIRY_MINUTES,
    usernameReserveExpiryMinutes: env.USERNAME_RESERVE_EXPIRY_MINUTES,
  },
} as const;

export default config;
