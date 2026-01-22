'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Shield, Zap, Eye, Lock, ArrowRight, CheckCircle2, Wallet, Link2, Send } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'Zero-Knowledge Privacy',
    description: 'Your wallet address stays hidden using Aleo\'s zk-SNARKs technology'
  },
  {
    icon: Zap,
    title: 'Instant Setup',
    description: 'Create your payment link in seconds without complex configurations'
  },
  {
    icon: Eye,
    title: 'No Tracking',
    description: 'Payments are private and can\'t be traced back to your wallet'
  },
  {
    icon: Lock,
    title: 'Full Control',
    description: 'You own your data. No centralized servers, no surveillance'
  }
]

const steps = [
  {
    icon: Wallet,
    title: 'Connect Wallet',
    description: 'Connect your Aleo wallet securely'
  },
  {
    icon: Link2,
    title: 'Create Link',
    description: 'Choose your username and customize your page'
  },
  {
    icon: Send,
    title: 'Share & Receive',
    description: 'Share your link and receive private payments'
  },
  {
    icon: Shield,
    title: 'Stay Anonymous',
    description: 'Your wallet address remains completely hidden'
  }
]

const privacyGuarantees = [
  'Wallet addresses never exposed on-chain',
  'Zero-knowledge proofs protect sender & receiver',
  'No email or personal info required',
  'Decentralized - no servers storing your data',
  'Open source and auditable code',
  'Built on Aleo\'s privacy-first blockchain'
]

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center py-20 relative"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-6"
        >
          <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
            Get Paid in Crypto{' '}
            <span className="glow-text block mt-2">Privately</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto"
        >
          Create your unique payment link. Share it anywhere. Receive crypto without revealing your wallet address.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <Link href="/create">
            <button className="cyber-button text-lg px-8 py-4 flex items-center gap-2 group">
              Create Your Link
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
          <Link href="/dashboard">
            <button className="px-8 py-4 rounded-lg border border-white/20 hover:border-cyber-purple
                             transition-all duration-300 hover:bg-white/5">
              View Dashboard
            </button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 max-w-4xl mx-auto"
        >
          {[
            { label: 'Private Transactions', value: '100%' },
            { label: 'Setup Time', value: '< 1 min' },
            { label: 'Data Stored', value: '0 bytes' }
          ].map((stat, i) => (
            <div key={i} className="glass-card p-6 rounded-xl">
              <div className="text-4xl font-bold glow-text mb-2">{stat.value}</div>
              <div className="text-gray-400">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.section>

      {/* How It Works */}
      <section className="py-20">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-4xl md:text-5xl font-bold text-center mb-16"
        >
          How It <span className="glow-text">Works</span>
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 rounded-xl hover:shadow-glow-purple transition-all duration-300 relative"
            >
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-purple-pink rounded-full
                            flex items-center justify-center text-xl font-bold">
                {i + 1}
              </div>
              <step.icon className="w-12 h-12 mb-4 text-cyber-purple" />
              <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
              <p className="text-gray-400">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 rounded-xl hover:shadow-glow-pink transition-all duration-300"
            >
              <feature.icon className="w-12 h-12 mb-4 text-cyber-pink" />
              <h3 className="text-2xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-gray-400 text-lg">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Privacy Guarantees */}
      <section className="py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="glass-card p-12 rounded-2xl max-w-4xl mx-auto"
        >
          <h2 className="text-4xl font-bold text-center mb-12">
            Privacy <span className="glow-text">Guarantees</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {privacyGuarantees.map((guarantee, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 className="w-6 h-6 text-cyber-green flex-shrink-0 mt-1" />
                <span className="text-lg text-gray-300">{guarantee}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card p-12 rounded-2xl max-w-3xl mx-auto"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Go <span className="glow-text">Private</span>?
          </h2>
          <p className="text-xl text-gray-400 mb-8">
            Join the privacy revolution. Create your payment link in under a minute.
          </p>
          <Link href="/create">
            <button className="cyber-button text-lg px-12 py-4 inline-flex items-center gap-2 group">
              Create Your Link Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
