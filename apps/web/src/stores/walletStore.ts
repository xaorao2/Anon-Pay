import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WalletState {
  wallet: string | null
  connected: boolean
  balance: number
  network: 'mainnet' | 'testnet'
  setWallet: (wallet: string | null) => void
  setConnected: (connected: boolean) => void
  setBalance: (balance: number) => void
  setNetwork: (network: 'mainnet' | 'testnet') => void
  reset: () => void
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      wallet: null,
      connected: false,
      balance: 0,
      network: 'testnet',

      setWallet: (wallet) => set({ wallet }),

      setConnected: (connected) => set({ connected }),

      setBalance: (balance) => set({ balance }),

      setNetwork: (network) => set({ network }),

      reset: () => set({
        wallet: null,
        connected: false,
        balance: 0,
        network: 'testnet',
      }),
    }),
    {
      name: 'anonpay-wallet-storage',
      partialize: (state) => ({
        network: state.network,
      }),
    }
  )
)
