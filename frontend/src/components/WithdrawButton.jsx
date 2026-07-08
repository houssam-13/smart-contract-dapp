import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBlockchain } from '@/hooks/useBlockchain';

export default function WithdrawButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();
  const { withdrawFunds } = useBlockchain();

  const handleWithdraw = async () => {
    if (!isAuthenticated) {
      setError('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await withdrawFunds();
      alert('Withdrawal successful!');
    } catch (err) {
      setError(err.message.includes('revert') 
        ? 'Withdrawal conditions not met' 
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2 w-full max-w-xs">
      {error && (
        <p className="text-red-500 text-sm animate-pulse duration-300">
          {error}
        </p>
      )}

      <button
        onClick={handleWithdraw}
        disabled={loading}
        className={`
          w-full px-4 py-2 rounded-lg font-medium transition-all
          flex items-center justify-center gap-2
          ${loading 
            ? 'bg-gray-400 cursor-not-allowed opacity-75' 
            : 'bg-green-500 hover:bg-green-600 text-white shadow-md'
          }
        `}
      >
        {loading && (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
        )}
        {loading ? 'Processing...' : 'Withdraw Funds'}
      </button>
    </div>
  );
}