import { useState, useCallback } from 'react'
import { api } from '@/lib/api'
import { useWallet } from './useWallet'

export interface PaymentLink {
  id: string
  username: string
  displayName?: string
  bio?: string
  avatar?: string
  totalReceived: number
  paymentCount: number
  monthlyReceived?: number
  createdAt: string
}

export function usePaymentLinks() {
  const { address } = useWallet()
  const [links, setLinks] = useState<PaymentLink[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalReceived = links.reduce((sum, link) => sum + link.totalReceived, 0)

  const fetchLinks = useCallback(async () => {
    if (!address) {
      setLinks([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await api.get(`/links/wallet/${address}`)
      setLinks(response.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch payment links')
      setLinks([])
    } finally {
      setLoading(false)
    }
  }, [address])

  const createLink = useCallback(async (
    username: string,
    displayName?: string,
    bio?: string
  ): Promise<PaymentLink> => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    const response = await api.post('/links', {
      username,
      displayName,
      bio,
      walletAddress: address,
    })

    const newLink = response.data
    setLinks((prev) => [...prev, newLink])
    return newLink
  }, [address])

  const deleteLink = useCallback(async (linkId: string): Promise<void> => {
    await api.delete(`/links/${linkId}`)
    setLinks((prev) => prev.filter((link) => link.id !== linkId))
  }, [])

  const updateLink = useCallback(async (
    linkId: string,
    updates: Partial<Pick<PaymentLink, 'displayName' | 'bio'>>
  ): Promise<PaymentLink> => {
    const response = await api.patch(`/links/${linkId}`, updates)
    const updatedLink = response.data

    setLinks((prev) =>
      prev.map((link) => (link.id === linkId ? updatedLink : link))
    )

    return updatedLink
  }, [])

  return {
    links,
    loading,
    error,
    totalReceived,
    fetchLinks,
    createLink,
    deleteLink,
    updateLink,
  }
}
