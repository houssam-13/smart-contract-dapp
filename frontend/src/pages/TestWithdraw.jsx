import React, { useState } from 'react';
import { useBlockchain } from '@/hooks/useBlockchain';

export default function TestWithdraw() {
  const { withdrawFunds, loading } = useBlockchain();
  const [message, setMessage] = useState('');

  const handleWithdraw = async () => {
    try {
      await withdrawFunds();
      setMessage('✅ Funds withdrawn successfully!');
    } catch (err) {
      setMessage(`❌ ${err.message}`);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">Test withdraw()</h2>
      <button
        onClick={handleWithdraw}
        className="bg-purple-600 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? 'Processing...' : 'Withdraw Funds'}
      </button>
      {message && <p className="mt-4">{message}</p>}
    </div>
  );
}
