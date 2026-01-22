'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams } from 'next/navigation'
import { Shield, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import PaymentForm from '@/components/PaymentForm'
import { api } from '@/lib/api'
import confetti from 'canvas-confetti'

interface PaymentLink {
  id: string
  username: string
  displayName?: string
  bio?: string
  avatar?: string
  totalReceived: number
  paymentCount: number
}

export default function PaymentPage() {
  const params = useParams()
  const username = params.username as string

  const [link, setLink] = useState<PaymentLink | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  useEffect(() => {
    const fetchLink = async () => {
      try {
        setLoading(true)
        const response = await api.get(`/links/${username}/public`)
        setLink(response.data.data || response.data)
      } catch (err: any) {
        setError(err.response?.data?.message || 'Payment link not found')
      } finally {
        setLoading(false)
      }
    }

    if (username) {
      fetchLink()
    }
  }, [username])

  const handlePaymentSuccess = () => {
    setPaymentSuccess(true)

    // Trigger confetti
    const duration = 3000
    const end = Date.now() + duration

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#a855f7', '#ec4899', '#3b82f6']
      })
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#a855f7', '#ec4899', '#3b82f6']
      })

      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }
    frame()
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-cyber-purple" />
          <p className="text-gray-400">Loading payment link...</p>
        </div>
      </div>
    )
  }

  if (error || !link) {
    return (
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 rounded-2xl max-w-2xl mx-auto text-center"
        >
          <AlertCircle className="w-16 h-16 mx-auto mb-6 text-red-500" />
          <h1 className="text-3xl font-bold mb-4">Payment Link Not Found</h1>
          <p className="text-xl text-gray-400 mb-8">
            {error || 'This payment link does not exist or has been removed.'}
          </p>
        </motion.div>
      </div>
    )
  }

  if (paymentSuccess) {
    return (
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-12 rounded-2xl max-w-2xl mx-auto text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <CheckCircle2 className="w-24 h-24 mx-auto mb-6 text-cyber-green" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-4">
            Payment <span className="glow-text">Successful!</span>
          </h1>
          <p className="text-xl text-gray-400 mb-8">
            Your private payment to <strong>@{username}</strong> has been sent successfully
          </p>
          <div className="glass-card p-6 rounded-xl bg-cyber-purple/10 mb-8">
            <Shield className="w-8 h-8 mx-auto mb-3 text-cyber-purple" />
            <p className="text-sm text-gray-300">
              This transaction was protected by zero-knowledge proofs. Neither sender nor receiver wallet addresses were exposed on-chain.
            </p>
          </div>
          <button
            onClick={() => setPaymentSuccess(false)}
            className="cyber-button"
          >
            Send Another Payment
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Recipient Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 rounded-2xl mb-8 text-center"
        >
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="mb-6"
          >
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-purple-pink p-1">
              <div className="w-full h-full rounded-full bg-cyber-dark flex items-center justify-center text-4xl font-bold">
                {link.displayName?.[0] || username[0].toUpperCase()}
              </div>
            </div>
          </motion.div>

          {/* Name */}
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {link.displayName || `@${username}`}
          </h1>
          <p className="text-cyber-purple text-lg mb-4">@{username}</p>

          {/* Bio */}
          {link.bio && (
            <p className="text-gray-400 max-w-md mx-auto mb-6">
              {link.bio}
            </p>
          )}

          {/* Privacy Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyber-purple/20 border border-cyber-purple/30">
            <Shield className="w-4 h-4 text-cyber-purple" />
            <span className="text-sm text-cyber-purple font-medium">
              Recipient's wallet is hidden
            </span>
          </div>
        </motion.div>

        {/* Payment Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <PaymentForm
            username={username}
            displayName={link.displayName || username}
            onSuccess={handlePaymentSuccess}
          />
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 space-y-4"
        >
          <div className="glass-card p-6 rounded-xl">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyber-green" />
              Privacy Guarantees
            </h3>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-green" />
                <span>Zero-knowledge proof protects both wallets</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-green" />
                <span>Transaction details remain confidential</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyber-green" />
                <span>Powered by Aleo blockchain</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
