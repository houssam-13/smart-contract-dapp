import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

function MetaMaskConnect() {
  const [account, setAccount] = useState('');
  const [error, setError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('Please install MetaMask to use this application');
      return;
    }

    try {
      setIsConnecting(true);
      setError('');

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setAccount(accounts[0]);
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', (newAccounts) => {
        if (newAccounts.length > 0) {
          setAccount(newAccounts[0]);
        } else {
          setAccount('');
        }
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    } catch (err) {
      if (err.code === 4001) {
        setError('Please connect your MetaMask wallet to continue');
      } else {
        setError('Failed to connect to MetaMask: ' + err.message);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    // Check if already connected
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then(accounts => {
          if (accounts.length > 0) {
            setAccount(accounts[0]);
          }
        })
        .catch(err => {
          setError('Failed to get accounts: ' + err.message);
        });
    }
  }, []);

  return (
    <div className="flex items-center space-x-4">
      {!account ? (
        <button
          onClick={connectWallet}
          disabled={isConnecting}
          className="bg-white/20 backdrop-blur-md border border-white/30 text-indigo-700 font-semibold px-6 py-2 rounded-xl shadow-md hover:bg-white/30 hover:text-purple-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      ) : (
        <div className="text-gray-600">
          Connected: {`${account.slice(0, 6)}...${account.slice(-4)}`}
        </div>
      )}
      {error && (
        <div className="text-red-600 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}

export default MetaMaskConnect; 