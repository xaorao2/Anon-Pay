'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle, Loader2, Sparkles } from 'lucide-react'
import CreateLinkForm from '@/components/CreateLinkForm'
import { useWallet } from '@/hooks/useWallet'
import ConnectButton from '@/components/ConnectButton'

export default function CreatePage() {
  const { connected } = useWallet()
  const router = useRouter()

  if (!connected) {
    return (
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 rounded-2xl max-w-2xl mx-auto text-center"
        >
          <Sparkles className="w-16 h-16 mx-auto mb-6 text-cyber-purple" />
          <h1 className="text-4xl font-bold mb-6">
            Create Your <span className="glow-text">Payment Link</span>
          </h1>
          <p className="text-xl text-gray-400 mb-8">
            Connect your wallet to create a private payment link
          </p>
          <ConnectButton />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <Sparkles className="w-16 h-16 mx-auto mb-6 text-cyber-purple" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Create Your <span className="glow-text">Payment Link</span>
          </h1>
          <p className="text-xl text-gray-400">
            Set up your personalized payment page in minutes
          </p>
        </motion.div>

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12"
        >
          {[
            { title: 'Private', desc: 'Wallet stays hidden' },
            { title: 'Instant', desc: 'Setup in seconds' },
            { title: 'Free', desc: 'No platform fees' }
          ].map((item, i) => (
            <div key={i} className="glass-card p-4 rounded-lg text-center">
              <h3 className="font-semibold mb-1">{item.title}</h3>
              <p className="text-sm text-gray-400">{item.desc}</p>
            </div>
          ))}
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <CreateLinkForm />
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 glass-card p-8 rounded-xl"
        >
          <h2 className="text-2xl font-bold mb-6 text-center">How It Works</h2>
          <div className="space-y-4 text-gray-300">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-cyber-green mt-1 flex-shrink-0" />
              <p>
                <strong>Choose your username</strong> - This will be your unique payment link URL
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-cyber-green mt-1 flex-shrink-0" />
              <p>
                <strong>Customize your page</strong> - Add your display name and bio (optional)
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-cyber-green mt-1 flex-shrink-0" />
              <p>
                <strong>Sign with wallet</strong> - Prove ownership without revealing your address
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-cyber-green mt-1 flex-shrink-0" />
              <p>
                <strong>Share your link</strong> - Start receiving private payments instantly
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
