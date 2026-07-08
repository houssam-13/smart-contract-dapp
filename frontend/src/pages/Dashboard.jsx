// src/pages/Dashboard.jsx - Enhanced version
import { useContext } from 'react';
import { ContractContext } from '@/contexts/ContractContext';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/EmptyState';
import ContractCard from '@/components/ContractCard';

export default function Dashboard() {
  const { contracts } = useContext(ContractContext);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Contracts</h1>
        <Link 
          to="/create-contract"
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg
                   hover:shadow-lg transition-all flex items-center gap-2"
        >
          <span>+</span> New Contract
        </Link>
      </div>

      {contracts.length === 0 ? (
        <EmptyState
          title="No Contracts Found"
          description="Get started by creating your first smart contract"
          actionText="Create Contract"
          actionLink="/create-contract"
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contracts.map(contract => (
            <ContractCard 
              key={contract.id}
              contract={contract}
              status={getContractStatus(contract)}
            />
          ))}
        </div>
      )}
    </div>
  );
}