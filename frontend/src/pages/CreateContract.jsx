import { useState, useContext } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBlockchain } from '@/hooks/useBlockchain';
import { ContractContext } from '@/contexts/ContractContext';
import FileUpload from '@/components/FileUpload';
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid';
import Spinner from '@/components/Spinner';

export default function CreateContract() {
  const { walletAddress } = useAuth();
  const { createContract } = useBlockchain();
  const { addContract } = useContext(ContractContext);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    recipient: '',
  });
  const [ipfsHash, setIpfsHash] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validateForm = () => {
    if (!/^0x[a-fA-F0-9]{40}$/.test(formData.recipient)) {
      throw new Error('Invalid Ethereum address');
    }
    if (isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      throw new Error('Amount must be a positive number');
    }
    if (!ipfsHash) throw new Error('Document upload required');
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error on input change
  };

  const handleUploadSuccess = (cid) => {
    setIpfsHash(cid);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      validateForm();
      
      const contractData = {
        id: Date.now().toString(),
        ...formData,
        ipfsHash,
        creator: walletAddress,
        amount: parseFloat(formData.amount),
        createdAt: new Date().toISOString(),
      };

      await createContract(contractData);
      addContract(contractData);
      
      // Reset form
      setFormData({ title: '', amount: '', recipient: '' });
      setIpfsHash(null);
      setError('success'); // Special success state

    } catch (error) {
      console.error('Contract creation error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-gray-900">Create New Contract</h2>
        <p className="mt-2 text-gray-600">Deploy a blockchain-powered smart contract</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Contract Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm 
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-200
                        transition-all duration-200"
              placeholder="Service Agreement"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Amount (ETH)
            </label>
            <input
              type="number"
              name="amount"
              min="0.001"
              step="0.001"
              value={formData.amount}
              onChange={handleInputChange}
              required
              className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm 
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-200
                        transition-all duration-200"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Recipient Address
          </label>
          <input
            type="text"
            name="recipient"
            value={formData.recipient}
            onChange={handleInputChange}
            required
            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm 
                      focus:border-blue-500 focus:ring-2 focus:ring-blue-200
                      transition-all duration-200 font-mono"
            placeholder="0x..."
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Contract Document
          </label>
          <FileUpload 
            onUploadSuccess={handleUploadSuccess}
            accept=".pdf,.doc,.docx,.txt"
            className="border-2 border-dashed border-gray-300 rounded-lg p-6"
          />
          {ipfsHash && (
            <div className="flex items-center text-green-600 mt-2">
              <CheckCircleIcon className="w-5 h-5 mr-2" />
              <span>Document securely stored on IPFS</span>
            </div>
          )}
        </div>

        {error && (
          <div className={`p-4 rounded-lg ${
            error === 'success' 
              ? 'bg-green-50 text-green-700' 
              : 'bg-red-50 text-red-700'
          }`}>
            <div className="flex items-center">
              {error === 'success' ? (
                <CheckCircleIcon className="w-5 h-5 mr-2" />
              ) : (
                <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
              )}
              <span>
                {error === 'success' 
                  ? 'Contract deployed successfully!'
                  : error}
              </span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg font-medium transition-all
            ${loading 
              ? 'bg-gray-300 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md'
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner className="w-5 h-5" />
              Deploying Contract...
            </span>
          ) : (
            'Deploy Smart Contract'
          )}
        </button>
      </form>
    </div>
  );
}