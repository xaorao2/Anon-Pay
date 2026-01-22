'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Plus, TrendingUp, Link2, DollarSign } from 'lucide-react'
import LinkCard from '@/components/LinkCard'
import { usePaymentLinks } from '@/hooks/usePaymentLinks'
import { useWallet } from '@/hooks/useWallet'
import ConnectButton from '@/components/ConnectButton'

export default function DashboardPage() {
  const { address, connected } = useWallet()
  const { links, loading, totalReceived, fetchLinks } = usePaymentLinks()

  useEffect(() => {
    if (connected && address) {
      fetchLinks()
    }
  }, [connected, address, fetchLinks])

  if (!connected) {
    return (
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 rounded-2xl max-w-2xl mx-auto text-center"
        >
          <h1 className="text-4xl font-bold mb-6">Dashboard</h1>
          <p className="text-xl text-gray-400 mb-8">
            Connect your wallet to view your payment links and stats
          </p>
          <ConnectButton />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              Your <span className="glow-text">Dashboard</span>
            </h1>
            <p className="text-gray-400 text-lg">
              Manage your payment links and track earnings
            </p>
          </div>
          <Link href="/create">
            <button className="cyber-button flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New Link
            </button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyber-purple/20 rounded-lg">
                <Link2 className="w-6 h-6 text-cyber-purple" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Active Links</p>
                <p className="text-3xl font-bold">{links.length}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyber-green/20 rounded-lg">
                <DollarSign className="w-6 h-6 text-cyber-green" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Received</p>
                <p className="text-3xl font-bold">{totalReceived.toFixed(2)} ALEO</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyber-pink/20 rounded-lg">
                <TrendingUp className="w-6 h-6 text-cyber-pink" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">This Month</p>
                <p className="text-3xl font-bold">
                  {links.reduce((sum, link) => sum + (link.monthlyReceived || 0), 0).toFixed(2)} ALEO
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Payment Links */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-2xl font-bold mb-6">Your Payment Links</h2>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyber-purple"></div>
            <p className="text-gray-400 mt-4">Loading your links...</p>
          </div>
        ) : links.length === 0 ? (
          <div className="glass-card p-12 rounded-xl text-center">
            <Link2 className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-2xl font-semibold mb-2">No payment links yet</h3>
            <p className="text-gray-400 mb-6">Create your first payment link to get started</p>
            <Link href="/create">
              <button className="cyber-button inline-flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Create Your First Link
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {links.map((link, i) => (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <LinkCard link={link} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Recent Activity */}
      {links.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12"
        >
          <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
          <div className="glass-card p-6 rounded-xl">
            <p className="text-gray-400 text-center py-8">
              Activity tracking coming soon...
            </p>
          </div>
        </motion.div>
      )}
    </div>
  )
}
