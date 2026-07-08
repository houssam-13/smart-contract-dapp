// src/hooks/useAuth.jsx
import { useEffect, useState } from 'react';
import { ethers } from 'ethers';

export const useAuth = () => {
  const [walletAddress, setWalletAddress] = useState(null);

  const checkIfWalletIsConnected = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length) setWalletAddress(accounts[0]);
    }
  };

  const connectWallet = async () => {
    try {
      if (!window.ethereum) throw new Error('Install MetaMask');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
    } catch (error) {
      console.error('Wallet connection failed:', error);
    }
  };

  const disconnect = () => {
    setWalletAddress(null); // manually disconnect
  };

  useEffect(() => {
    checkIfWalletIsConnected();

    // Optionally listen for wallet changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        setWalletAddress(accounts[0] || null);
      });
    }

    return () => {
      if (window.ethereum?.removeListener) {
        window.ethereum.removeListener('accountsChanged', () => {});
      }
    };
  }, []);

  return {
    isConnected: !!walletAddress,
    walletAddress,
    connectWallet,
    disconnect
  };
};
