import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { WalletProvider } from '@/components/WalletProvider'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AnonPay - Private Payment Links on Aleo',
  description: 'Get paid in crypto without revealing your wallet. Privacy-first payment links powered by Aleo.',
  keywords: 'aleo, privacy, crypto, payments, anonymous, zk-SNARKs',
  openGraph: {
    title: 'AnonPay - Private Payment Links on Aleo',
    description: 'Get paid in crypto without revealing your wallet',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <WalletProvider>
          <div className="min-h-screen flex flex-col relative overflow-x-hidden">
            {/* Animated background */}
            <div className="fixed inset-0 -z-10">
              <div className="absolute inset-0 bg-cyber-darker" />
              <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0 bg-gradient-radial from-cyber-purple/20 via-transparent to-transparent" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-cyber-pink/20 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyber-blue/20 rounded-full blur-3xl" />
              </div>
              {/* Grid pattern */}
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: 'linear-gradient(rgba(168, 85, 247, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(168, 85, 247, 0.2) 1px, transparent 1px)',
                backgroundSize: '40px 40px'
              }} />
            </div>

            <Header />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
          </div>
        </WalletProvider>
      </body>
    </html>
  )
}
