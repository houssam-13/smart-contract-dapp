import React, { useState } from 'react';
import { useBlockchain } from '@/hooks/useBlockchain';

export default function TestCreateContract() {
  const { createContract, loading, error } = useBlockchain();
  const [formData, setFormData] = useState({
    id: 1,
    recipient: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', // one of your Hardhat accounts
    amount: '0.01',
    ipfsHash: 'QmFakeTestHash123'
  });
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSuccess('');
      await createContract(formData);
      setSuccess('✅ Contract created successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">Test createContract</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {['id', 'recipient', 'amount', 'ipfsHash'].map((field) => (
          <div key={field}>
            <label className="block mb-1 capitalize">{field}</label>
            <input
              className="w-full p-2 border rounded"
              name={field}
              value={formData[field]}
              onChange={handleChange}
              required
            />
          </div>
        ))}
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Contract'}
        </button>
        {error && <p className="text-red-600 mt-2">❌ {error}</p>}
        {success && <p className="text-green-600 mt-2">{success}</p>}
      </form>
    </div>
  );
}
