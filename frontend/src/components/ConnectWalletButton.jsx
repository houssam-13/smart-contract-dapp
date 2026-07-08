// src/components/ConnectWalletButton.jsx
import { useAuth } from '../hooks/useAuth'; // ✅ Adjust relative path as needed

export default function ConnectWalletButton() {
  const { isConnected, walletAddress, connectWallet, disconnect } = useAuth();

  return (
    <button
      onClick={isConnected ? disconnect : connectWallet}
      className="ml-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
    >
      {isConnected 
        ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
        : "Connect Wallet"}
    </button>
  );
}
