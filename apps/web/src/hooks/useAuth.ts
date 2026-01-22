import { useState, useEffect } from 'react'
import { useWallet } from './useWallet'
import { api } from '@/lib/api'

interface AuthUser {
  address: string
  username?: string
  createdAt: string
}

export function useAuth() {
  const { address, connected, signMessage } = useWallet()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      if (!connected || !address) {
        setUser(null)
        setAuthenticated(false)
        setLoading(false)
        return
      }

      try {
        // Check if user exists
        const response = await api.get(`/auth/user/${address}`)
        setUser(response.data)
        setAuthenticated(true)
      } catch (err) {
        setUser(null)
        setAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [address, connected])

  const authenticate = async (): Promise<void> => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    try {
      // Request nonce from server
      const nonceResponse = await api.get(`/auth/nonce/${address}`)
      const nonce = nonceResponse.data.nonce

      // Sign nonce
      const message = `AnonPay Authentication: ${nonce}`
      const signature = await signMessage(message)

      // Verify signature
      const authResponse = await api.post('/auth/verify', {
        address,
        signature,
        message,
      })

      setUser(authResponse.data.user)
      setAuthenticated(true)
    } catch (error) {
      console.error('Authentication failed:', error)
      throw new Error('Failed to authenticate')
    }
  }

  const logout = () => {
    setUser(null)
    setAuthenticated(false)
  }

  return {
    user,
    authenticated,
    loading,
    authenticate,
    logout,
  }
}
