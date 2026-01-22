import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    walletAddress: string;
  };
}

export interface CreateLinkData {
  username: string;
  displayName: string;
  bio?: string;
  walletAddress: string;
  commitmentHash: string;
}

export interface InitiatePaymentData {
  linkId: string;
  amount: bigint;
  senderAddressHash: string;
  encryptedNote?: string;
}

export interface ConfirmPaymentData {
  paymentId: string;
  transactionId: string;
  linkIdOnChain: string;
}

export interface AleoTransaction {
  type: 'execute' | 'deploy';
  programId: string;
  functionName: string;
  inputs: string[];
  fee: bigint;
}

export interface EncryptedData {
  encryptedData: string;
  iv: string;
  authTag: string;
}

export interface PublicLinkInfo {
  username: string;
  displayName: string;
  bio?: string;
  linkIdOnChain: string;
  paymentCount: number;
  isActive: boolean;
}

export interface PaymentHistory {
  id: string;
  amount: bigint;
  senderAddressHash: string;
  status: string;
  createdAt: Date;
  confirmedAt?: Date;
  transactionId?: string;
}

export interface JWTPayload {
  userId: string;
  walletAddress: string;
  iat?: number;
  exp?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
