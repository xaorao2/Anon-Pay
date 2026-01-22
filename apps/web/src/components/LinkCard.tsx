'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, ExternalLink, QrCode, TrendingUp, Check, MoreVertical, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'

interface PaymentLink {
  id: string
  username: string
  displayName?: string
  totalReceived: number
  paymentCount: number
  createdAt: string
  monthlyReceived?: number
}

interface LinkCardProps {
  link: PaymentLink
}

export default function LinkCard({ link }: LinkCardProps) {
  const [copied, setCopied] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  const paymentUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/pay/${link.username}`

  const handleCopy = () => {
    navigator.clipboard.writeText(paymentUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass-card p-6 rounded-xl hover:shadow-glow-purple transition-all duration-300 relative"
    >
      {/* Menu Button */}
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-lg transition-colors"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute top-12 right-4 glass-card rounded-lg overflow-hidden z-50 min-w-[150px]">
            <button
              onClick={() => {
                setShowMenu(false)
                // Handle delete
              }}
              className="w-full flex items-center gap-2 px-4 py-2 hover:bg-red-500/10 text-red-400 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </>
      )}

      {/* Avatar/Initial */}
      <div className="w-16 h-16 mb-4 rounded-full bg-gradient-purple-pink p-1">
        <div className="w-full h-full rounded-full bg-cyber-dark flex items-center justify-center text-2xl font-bold">
          {link.displayName?.[0] || link.username[0].toUpperCase()}
        </div>
      </div>

      {/* Name & Username */}
      <h3 className="text-xl font-semibold mb-1">
        {link.displayName || `@${link.username}`}
      </h3>
      <p className="text-gray-400 text-sm mb-4">@{link.username}</p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6 py-4 border-y border-white/10">
        <div>
          <p className="text-xs text-gray-400 mb-1">Total Received</p>
          <p className="text-lg font-bold text-cyber-green">
            {link.totalReceived.toFixed(2)} ALEO
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Payments</p>
          <p className="text-lg font-bold">{link.paymentCount}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        {/* Copy Link */}
        <button
          onClick={handleCopy}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                   bg-white/5 hover:bg-white/10 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-cyber-green" />
              <span className="text-cyber-green">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy Link
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2">
          {/* View Page */}
          <Link href={`/pay/${link.username}`} target="_blank">
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                             bg-white/5 hover:bg-white/10 transition-colors">
              <ExternalLink className="w-4 h-4" />
              View
            </button>
          </Link>

          {/* QR Code */}
          <button
            onClick={() => setShowQR(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                     bg-white/5 hover:bg-white/10 transition-colors"
          >
            <QrCode className="w-4 h-4" />
            QR
          </button>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowQR(false)} />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative glass-card p-8 rounded-2xl max-w-sm w-full"
          >
            <h3 className="text-xl font-bold mb-4 text-center">Payment QR Code</h3>
            <div className="bg-white p-4 rounded-lg mb-4">
              <QRCodeSVG
                value={paymentUrl}
                size={256}
                level="H"
                className="w-full h-auto"
              />
            </div>
            <p className="text-sm text-gray-400 text-center mb-4">
              Scan to pay @{link.username}
            </p>
            <button
              onClick={() => setShowQR(false)}
              className="w-full cyber-button"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
