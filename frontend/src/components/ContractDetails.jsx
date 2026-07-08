import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import { useContext } from 'react';
import { ContractContext } from '@/contexts/ContractContext';
import { useBlockchain } from '@/hooks/useBlockchain';
import { useEffect, useState } from 'react';

export default function ContractDetails() {
  const { id } = useParams();
  const { contracts } = useContext(ContractContext);
  const { getContractInfo } = useBlockchain();
  const [contractDetails, setContractDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      try {
        // 1. Trouver le contrat localement
        const localContract = contracts.find(c => c.id === id);
        
        // 2. Récupérer les données on-chain
        const onChainData = await getContractInfo();
        
        // Fusionner les données
        setContractDetails({
          ...localContract,
          ...onChainData
        });
        
      } catch (error) {
        setError('Impossible de charger les détails du contrat');
      } finally {
        setLoading(false);
      }
    };
    
    loadDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin inline-block w-6 h-6 border-2 border-current border-t-transparent rounded-full"></div>
        <p className="mt-2">Chargement...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Détails du contrat</h1>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-500">Titre</label>
          <p className="mt-1">{contractDetails.title}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-500">Montant</label>
          <p className="mt-1">{contractDetails.amount} ETH</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-500">Bénéficiaire</label>
          <p className="mt-1 font-mono">{contractDetails.recipient}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-500">Document</label>
          <a 
            href={contractDetails.ipfsHash} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            Voir le document IPFS
          </a>
        </div>

        <div className="mt-8">
          <Link 
            to="/dashboard" 
            className="text-blue-500 hover:text-blue-600"
          >
            &larr; Retour au tableau de bord
          </Link>
        </div>
      </div>
    </div>
  );
}