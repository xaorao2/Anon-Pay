import { useWallet as useAleoWallet } from '@demox-labs/aleo-wallet-adapter-react'
import { useWalletModal } from '@demox-labs/aleo-wallet-adapter-reactui'
import { useWalletStore } from '@/stores/walletStore'
import { useEffect } from 'react'

export function useWallet() {
  const { wallet, publicKey, connected, disconnect, signMessage: aleoSignMessage, requestTransaction } = useAleoWallet()
  const { setVisible } = useWalletModal()
  const { setWallet, setConnected } = useWalletStore()

  const address = publicKey?.toString()

  useEffect(() => {
    setWallet(address || null)
    setConnected(connected)
  }, [address, connected, setWallet, setConnected])

  // Wrap connect to open the wallet modal
  const connect = () => {
    setVisible(true)
  }

  const signMessage = async (message: string): Promise<string> => {
    if (!aleoSignMessage) {
      throw new Error('Wallet does not support message signing')
    }

    try {
      const signature = await aleoSignMessage(new TextEncoder().encode(message))
      return Buffer.from(signature).toString('hex')
    } catch (error) {
      console.error('Error signing message:', error)
      throw new Error('Failed to sign message')
    }
  }

  return {
    wallet,
    address,
    connected,
    connect,
    disconnect,
    signMessage,
    requestTransaction,
  }
}
