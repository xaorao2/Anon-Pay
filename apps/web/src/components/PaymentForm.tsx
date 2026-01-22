'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Loader2, Shield } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'
import { useSendPayment } from '@/hooks/useSendPayment'
import ConnectButton from './ConnectButton'

interface PaymentFormProps {
  username: string
  displayName: string
  onSuccess: () => void
}

export default function PaymentForm({ username, displayName, onSuccess }: PaymentFormProps) {
  const { connected } = useWallet()
  const { sendPayment, loading } = useSendPayment()

  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    try {
      await sendPayment(username, parseFloat(amount), note)
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Payment failed. Please try again.')
    }
  }

  return (
    <div className="glass-card p-8 rounded-2xl">
      <h2 className="text-2xl font-bold mb-6">
        Send Payment to <span className="glow-text">{displayName}</span>
      </h2>

      {!connected ? (
        <div className="text-center py-8">
          <p className="text-gray-400 mb-6">Connect your wallet to send a payment</p>
          <ConnectButton />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Amount <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.000001"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="cyber-input pr-20"
                required
                disabled={loading}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">
                ALEO
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Minimum: 0.000001 ALEO
            </p>
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Note (Optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a private note to your payment..."
              className="cyber-input resize-none"
              rows={3}
              maxLength={200}
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-2">
              {note.length}/200 characters
            </p>
          </div>

          {/* Privacy Notice */}
          <div className="glass-card p-4 rounded-lg bg-cyber-purple/10 border border-cyber-purple/30">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-cyber-purple flex-shrink-0 mt-0.5" />
              <div className="text-sm text-gray-300">
                <p className="font-medium text-white mb-1">Privacy Protected</p>
                <p>
                  This payment uses zero-knowledge proofs. Your wallet address and the recipient's
                  wallet address remain completely hidden on-chain.
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400"
            >
              {error}
            </motion.div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !amount}
            className="cyber-button w-full flex items-center justify-center gap-2 disabled:opacity-50
                     disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Send Private Payment
              </>
            )}
          </button>

          {/* Info Text */}
          <p className="text-xs text-gray-500 text-center">
            By sending this payment, you agree to our Terms of Service and Privacy Policy
          </p>
        </form>
      )}
    </div>
  )
}
