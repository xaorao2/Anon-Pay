import { useState } from 'react'
import { useWallet } from './useWallet'
import { api } from '@/lib/api'
import { executeAleoTransaction, formatAleoAmount } from '@/lib/aleo'

export function useSendPayment() {
  const { address, wallet, requestTransaction } = useWallet()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendPayment = async (
    username: string,
    amount: number,
    note?: string
  ): Promise<string> => {
    if (!address || !wallet || !requestTransaction) {
      throw new Error('Wallet not connected')
    }

    setLoading(true)
    setError(null)

    try {
      // Get recipient's encrypted address from server
      const linkResponse = await api.get(`/links/${username}/public`)
      const linkData = linkResponse.data.data || linkResponse.data
      const recipientId = linkData.linkIdOnChain || linkData.id

      // Create payment request to get encrypted recipient address
      const paymentRequest = await api.post('/payments/prepare', {
        linkId: recipientId,
        amount,
        note,
      })

      const paymentData = paymentRequest.data.data || paymentRequest.data
      const { recipientAddress, paymentId, linkIdOnChain } = paymentData

      // Execute public transfer on Aleo blockchain
      // Using transfer_public which uses public balance mappings
      // Inputs: recipient address, amount in microcredits (sender is self.caller)
      const txId = await executeAleoTransaction(
        { publicKey: address, requestTransaction },
        'credits.aleo',
        'transfer_public',
        [recipientAddress, formatAleoAmount(amount)]
      )

      // Confirm payment on server
      await api.post('/payments/confirm', {
        paymentId,
        transactionId: txId,
        linkIdOnChain,
      })

      return txId
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Payment failed'
      setError(message)
      throw new Error(message)
    } finally {
      setLoading(false)
    }
  }

  return {
    sendPayment,
    loading,
    error,
  }
}
