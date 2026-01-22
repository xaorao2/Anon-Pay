import { config } from '../config/env';
import { AleoTransaction } from '../types';

export class AleoService {
  /**
   * Build transaction for creating payment link on-chain
   */
  static buildCreateLinkTransaction(
    walletAddress: string,
    username: string,
    commitmentHash: string
  ): AleoTransaction {
    return {
      type: 'execute',
      programId: config.aleo.programId,
      functionName: 'create_payment_link',
      inputs: [
        walletAddress,
        this.stringToField(username),
        commitmentHash,
      ],
      fee: BigInt(1_000_000), // 1 credit fee
    };
  }

  /**
   * Build transaction for sending payment
   */
  static buildSendPaymentTransaction(
    linkIdOnChain: string,
    amount: bigint,
    senderAddress: string,
    encryptedNote?: string
  ): AleoTransaction {
    const noteField = encryptedNote
      ? this.stringToField(encryptedNote.substring(0, 32))
      : '0field';

    return {
      type: 'execute',
      programId: config.aleo.programId,
      functionName: 'send_payment',
      inputs: [
        linkIdOnChain,
        `${amount}u64`,
        senderAddress,
        noteField,
      ],
      fee: BigInt(2_000_000), // 2 credit fee
    };
  }

  /**
   * Verify transaction on-chain
   */
  static async verifyTransaction(transactionId: string): Promise<{
    confirmed: boolean;
    status: string;
    blockHeight?: number;
  }> {
    try {
      const response = await fetch(
        `${config.aleo.rpcUrl}/transaction/${transactionId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        return {
          confirmed: false,
          status: 'not_found',
        };
      }

      const data = await response.json();

      return {
        confirmed: data.type === 'accepted',
        status: data.type || 'pending',
        blockHeight: data.block_height,
      };
    } catch (error) {
      console.error('Failed to verify transaction:', error);
      return {
        confirmed: false,
        status: 'error',
      };
    }
  }

  /**
   * Get payment link data from chain
   */
  static async getPaymentLinkOnChain(linkId: string): Promise<{
    exists: boolean;
    owner?: string;
    commitmentHash?: string;
    totalReceived?: bigint;
  }> {
    try {
      const response = await fetch(
        `${config.aleo.rpcUrl}/program/${config.aleo.programId}/mapping/payment_links/${linkId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        return { exists: false };
      }

      const data = await response.json();

      return {
        exists: true,
        owner: data.owner,
        commitmentHash: data.commitment_hash,
        totalReceived: BigInt(data.total_received || 0),
      };
    } catch (error) {
      console.error('Failed to get payment link from chain:', error);
      return { exists: false };
    }
  }

  /**
   * Get payment details from chain
   */
  static async getPaymentOnChain(paymentId: string): Promise<{
    exists: boolean;
    linkId?: string;
    amount?: bigint;
    senderHash?: string;
    timestamp?: number;
  }> {
    try {
      const response = await fetch(
        `${config.aleo.rpcUrl}/program/${config.aleo.programId}/mapping/payments/${paymentId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        return { exists: false };
      }

      const data = await response.json();

      return {
        exists: true,
        linkId: data.link_id,
        amount: BigInt(data.amount || 0),
        senderHash: data.sender_hash,
        timestamp: data.timestamp,
      };
    } catch (error) {
      console.error('Failed to get payment from chain:', error);
      return { exists: false };
    }
  }

  /**
   * Estimate transaction fee
   */
  static async estimateFee(transaction: AleoTransaction): Promise<bigint> {
    // Basic fee estimation
    // In production, this would call the Aleo RPC to get accurate fee estimates
    const baseFee = BigInt(1_000_000); // 1 credit
    const executionFee = BigInt(transaction.inputs.length * 100_000);

    return baseFee + executionFee;
  }

  /**
   * Convert string to Aleo field element
   * NOTE: This is a simplified version. In production, use proper Aleo SDK
   */
  private static stringToField(str: string): string {
    // Convert string to bytes, then to field element
    // Aleo field elements are 253 bits max
    const encoder = new TextEncoder();
    const bytes = encoder.encode(str.substring(0, 31)); // Max 31 chars for safety

    let num = BigInt(0);
    for (let i = 0; i < bytes.length; i++) {
      num = num * BigInt(256) + BigInt(bytes[i]);
    }

    return `${num}field`;
  }

  /**
   * Convert field element back to string
   */
  static fieldToString(field: string): string {
    const numStr = field.replace('field', '');
    let num = BigInt(numStr);

    const bytes: number[] = [];
    while (num > 0) {
      bytes.unshift(Number(num % BigInt(256)));
      num = num / BigInt(256);
    }

    const decoder = new TextDecoder();
    return decoder.decode(new Uint8Array(bytes));
  }

  /**
   * Check if program is deployed
   */
  static async isProgramDeployed(): Promise<boolean> {
    try {
      const response = await fetch(
        `${config.aleo.rpcUrl}/program/${config.aleo.programId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Failed to check program deployment:', error);
      return false;
    }
  }
}

export default AleoService;
