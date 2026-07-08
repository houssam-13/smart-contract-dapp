import { createWeb3Modal, defaultWagmiConfig } from '@web3modal/wagmi'
import { polygonMumbai } from 'viem/chains'

// Your Web3Modal project ID
const projectId = '169115b7db1e69e2c67b0f44798c6c97'

// Dapp metadata
const metadata = {
  name: 'Smart Contract SaaS',
  description: 'My awesome SaaS for smart contracts',
  url: 'http://localhost:5174',
  icons: ['https://yourapp.com/logo.png'] // Use your logo if needed
}

// Supported chains
const chains = [polygonMumbai]

// Create wagmi config
export const wagmiConfig = defaultWagmiConfig({
  chains,
  projectId,
  metadata
})

// Initialize Web3Modal (must be called once)
createWeb3Modal({
  wagmiConfig,
  projectId,
  chains
})
