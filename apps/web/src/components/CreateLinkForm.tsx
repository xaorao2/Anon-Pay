'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle, Loader2, User, AtSign, FileText, Copy, ExternalLink } from 'lucide-react'
import { api } from '@/lib/api'
import { useWallet } from '@/hooks/useWallet'

export default function CreateLinkForm() {
  const router = useRouter()
  const { address, signMessage } = useWallet()

  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [createdLink, setCreatedLink] = useState<{username: string, linkUrl: string} | null>(null)
  const [copied, setCopied] = useState(false)

  // Debounced username check
  useEffect(() => {
    const checkUsername = async () => {
      if (username.length < 3) {
        setUsernameAvailable(null)
        return
      }

      // Validate username format
      if (!/^[a-z0-9_-]+$/.test(username)) {
        setUsernameAvailable(false)
        return
      }

      setCheckingUsername(true)
      try {
        const response = await api.get(`/username/check/${username}`)
        const data = response.data.data || response.data
        setUsernameAvailable(data.available)
      } catch (err) {
        setUsernameAvailable(false)
      } finally {
        setCheckingUsername(false)
      }
    }

    const timeout = setTimeout(checkUsername, 500)
    return () => clearTimeout(timeout)
  }, [username])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!usernameAvailable) {
      setError('Please choose an available username')
      return
    }

    setLoading(true)

    try {
      // Create message to sign
      const message = `Create AnonPay link: ${username}`

      // Request wallet signature
      const signature = await signMessage(message)

      // Create payment link using quick-create endpoint
      const response = await api.post('/links/quick-create', {
        username,
        displayName: displayName || undefined,
        bio: bio || undefined,
        walletAddress: address,
        signature,
        message,
      })

      // Show success with created link
      const responseData = response.data.data || response.data
      setCreatedLink({
        username: responseData.username,
        linkUrl: `${window.location.origin}${responseData.linkUrl}`
      })
      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create payment link. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getUsernameStatus = () => {
    if (username.length === 0) return null
    if (username.length < 3) {
      return { icon: XCircle, color: 'text-red-400', text: 'At least 3 characters' }
    }
    if (!/^[a-z0-9_-]+$/.test(username)) {
      return { icon: XCircle, color: 'text-red-400', text: 'Only lowercase, numbers, - and _' }
    }
    if (checkingUsername) {
      return { icon: Loader2, color: 'text-gray-400', text: 'Checking...', spinning: true }
    }
    if (usernameAvailable === true) {
      return { icon: CheckCircle2, color: 'text-cyber-green', text: 'Available!' }
    }
    if (usernameAvailable === false) {
      return { icon: XCircle, color: 'text-red-400', text: 'Not available' }
    }
    return null
  }

  const status = getUsernameStatus()

  const copyToClipboard = async () => {
    if (createdLink) {
      await navigator.clipboard.writeText(createdLink.linkUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // Show success screen after link creation
  if (success && createdLink) {
    return (
      <div className="glass-card p-8 rounded-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6"
        >
          {/* Success Icon */}
          <div className="w-20 h-20 mx-auto rounded-full bg-cyber-green/20 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-cyber-green" />
          </div>

          {/* Success Message */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Payment Link Created!</h2>
            <p className="text-gray-400">Your payment link is ready to share</p>
          </div>

          {/* Link Display */}
          <div className="glass-card p-4 rounded-xl bg-cyber-purple/10 border border-cyber-purple/30">
            <p className="text-sm text-gray-400 mb-2">Your payment link:</p>
            <div className="flex items-center gap-2 justify-center flex-wrap">
              <code className="text-cyber-green text-lg break-all">{createdLink.linkUrl}</code>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={copyToClipboard}
              className="cyber-button flex-1 flex items-center justify-center gap-2"
            >
              <Copy className="w-5 h-5" />
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
            <a
              href={createdLink.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cyber-button-secondary flex-1 flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-5 h-5" />
              View Page
            </a>
          </div>

          {/* Go to Dashboard Button */}
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full py-3 text-gray-400 hover:text-white transition-colors underline underline-offset-4"
          >
            Go to Dashboard →
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="glass-card p-8 rounded-2xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium mb-2 flex items-center gap-2">
            <AtSign className="w-4 h-4" />
            Username <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="yourname"
              className="cyber-input pr-12"
              required
              disabled={loading}
              maxLength={30}
            />
            {status && (
              <div className={`absolute right-4 top-1/2 -translate-y-1/2 ${status.color}`}>
                <status.icon className={`w-5 h-5 ${status.spinning ? 'animate-spin' : ''}`} />
              </div>
            )}
          </div>
          {status && (
            <p className={`text-sm mt-2 ${status.color}`}>
              {status.text}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-2">
            Your payment link will be: {typeof window !== 'undefined' && window.location.origin}/pay/<strong>{username || 'yourname'}</strong>
          </p>
        </div>

        {/* Display Name */}
        <div>
          <label className="block text-sm font-medium mb-2 flex items-center gap-2">
            <User className="w-4 h-4" />
            Display Name (Optional)
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your Name or Brand"
            className="cyber-input"
            disabled={loading}
            maxLength={50}
          />
          <p className="text-xs text-gray-500 mt-2">
            This will be shown on your payment page
          </p>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Bio (Optional)
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell people what you do or why you're accepting payments..."
            className="cyber-input resize-none"
            rows={4}
            disabled={loading}
            maxLength={200}
          />
          <p className="text-xs text-gray-500 mt-2">
            {bio.length}/200 characters
          </p>
        </div>

        {/* Preview */}
        {username && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 rounded-xl bg-cyber-purple/5 border border-cyber-purple/20"
          >
            <p className="text-sm text-gray-400 mb-3">Preview:</p>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-purple-pink p-1">
                <div className="w-full h-full rounded-full bg-cyber-dark flex items-center justify-center text-xl font-bold">
                  {displayName?.[0] || username[0].toUpperCase()}
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-1">
                {displayName || `@${username}`}
              </h3>
              <p className="text-cyber-purple text-sm mb-2">@{username}</p>
              {bio && <p className="text-gray-400 text-sm">{bio}</p>}
            </div>
          </motion.div>
        )}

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
          disabled={loading || !usernameAvailable || checkingUsername}
          className="cyber-button w-full flex items-center justify-center gap-2
                   disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating Your Link...
            </>
          ) : (
            'Create Payment Link'
          )}
        </button>

        {/* Info */}
        <div className="text-sm text-gray-400 space-y-2">
          <p>
            You'll be asked to sign a message with your wallet to verify ownership.
            This doesn't cost any gas and your wallet address won't be publicly visible.
          </p>
        </div>
      </form>
    </div>
  )
}
