import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getContract } from '../utils/contract';
import { getIPFSUrl } from '../utils/ipfs';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { CameraIcon, CurrencyDollarIcon, ClockIcon } from '@heroicons/react/24/outline';

function Catalog() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [rentalDays, setRentalDays] = useState({}); // { [materialId]: days }

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      setError('');
      // Fetch equipment from backend
      const response = await fetch('http://localhost:5000/equipment');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch equipment');
      }
      const equipment = await response.json();
      // Map to use numeric materialId and default price 0.1
      const mapped = equipment.map((item) => ({
        id: item.materialId, // Use the numeric materialId
        name: item.name,
        description: item.description,
        deposit: item.price, // Always use the price from backend
        isAvailable: true,
        ipfsHash: item.ipfsHash,
        imageUrl: item.filename
          ? `https://w3s.link/ipfs/${item.ipfsHash}/${item.filename}`
          : (item.ipfsHash ? getIPFSUrl(item.ipfsHash) : null)
      }));
      setMaterials(mapped);
      // Set default days to 1 for each material
      const defaultDays = {};
      mapped.forEach(m => { defaultDays[m.id] = 1; });
      setRentalDays(defaultDays);
    } catch (err) {
      console.error('Error loading materials:', err);
      setError(err.message || 'Failed to load materials. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleRentalRequest = async (materialId) => {
    try {
      setRequesting(true);
      setError('');
      const contract = await getContract();
      const material = materials.find(m => m.id === materialId);
      if (!material) {
        throw new Error('Material not found');
      }
      if (!material.deposit) {
        throw new Error('No price set for this equipment.');
      }
      const days = rentalDays[materialId] || 1;
      const total = (parseFloat(material.deposit) * days).toString();

      // Get the signer's address for the backend record
      const signer = await contract.runner.getAddress(); // Use contract.runner for ethers v6
      if (!signer) {
        throw new Error('Could not get connected wallet address.');
      }

      // Use numeric materialId for contract call
      const tx = await contract.requestRental(
        materialId,
        { value: ethers.parseEther(total) }
      );
      const receipt = await tx.wait();

      // Extract contractRentalId from the event
      let contractRentalId = null;
      if (receipt && receipt.logs) {
        // Assuming RentalRequested event is emitted with rentalId as the first indexed parameter
        const rentalRequestedEvent = receipt.logs.find(log => contract.interface.parseLog(log)?.name === 'RentalRequested');
        if (rentalRequestedEvent) {
          contractRentalId = Number(contract.interface.parseLog(rentalRequestedEvent).args[0]);
        }
      }

      if (!contractRentalId) {
        throw new Error('Failed to get rental ID from contract event.');
      }

      // Save rental in backend with contractRentalId and walletAddress
      if (token) {
        await fetch('http://localhost:5000/rentals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ materialId, days, contractRentalId, walletAddress: signer })
        });
      }
      alert('Rental request submitted successfully!');
      loadMaterials(); // Refresh the materials list
    } catch (err) {
      console.error('Error requesting rental:', err);
      setError(err.message || 'Failed to request rental. Please try again.');
    } finally {
      setRequesting(false);
    }
  };

  const handleDaysChange = (materialId, value) => {
    const days = Math.max(1, parseInt(value) || 1);
    setRentalDays(prev => ({ ...prev, [materialId]: days }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mb-6"></div>
        <h1 className="text-3xl font-bold text-indigo-700 mb-2">Loading Equipment...</h1>
        <p className="text-gray-500">Please wait while we fetch the latest catalog.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 pb-16">
      {/* Hero Banner */}
      <div className="relative h-64 flex items-center justify-center mb-12 overflow-hidden rounded-b-3xl shadow-lg" style={{backgroundImage: "url('/william-thomas-ny6tO4ItOEY-unsplash.jpg')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-blue-900/30 backdrop-blur-sm"></div>
        <div className="relative z-10 text-center text-white max-w-2xl mx-auto p-8 rounded-3xl bg-white/10 backdrop-blur-md shadow-2xl border border-white/20">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-2 drop-shadow-lg">Equipment Catalog</h1>
          <p className="text-lg md:text-xl font-light">Browse and rent professional equipment with blockchain security.</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {materials.length === 0 ? (
          <div className="text-center py-16">
            <CameraIcon className="w-16 h-16 mx-auto text-indigo-300 mb-4" />
            <p className="text-gray-600 text-xl">No equipment available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {materials.map((material) => {
              const days = rentalDays[material.id] || 1;
              const total = (parseFloat(material.deposit) * days).toFixed(4);
              const handleRentClick = () => {
                if (!user) {
                  navigate('/login', { state: { from: location } });
                } else {
                  handleRentalRequest(material.id);
                }
              };
              return (
                <div key={material.id} className="relative bg-white/80 rounded-3xl shadow-xl hover:shadow-2xl transition-shadow p-8 flex flex-col items-center backdrop-blur-md border border-indigo-100 group">
                  {material.imageUrl && (
                    <div className="relative h-48 w-full mb-4 overflow-hidden rounded-2xl shadow-lg">
                      <img
                        src={material.imageUrl}
                        alt={material.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/placeholder-image.png';
                        }}
                      />
                    </div>
                  )}
                  <h2 className="text-2xl font-bold mb-2 text-indigo-800 text-center">{material.name}</h2>
                  <p className="text-gray-600 mb-2 text-center">{material.description}</p>
                  <div className="flex items-center gap-2 mb-2">
                    <CurrencyDollarIcon className="w-5 h-5 text-yellow-500" />
                    <span className="text-gray-700 font-semibold">Deposit per day:</span>
                    <span className="text-indigo-700 font-bold">{material.deposit} POL</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <ClockIcon className="w-5 h-5 text-blue-500" />
                    <label className="text-gray-700">Number of Days</label>
                    <input
                      type="number"
                      min="1"
                      value={days}
                      onChange={e => handleDaysChange(material.id, e.target.value)}
                      className="border rounded-md px-3 py-2 w-24 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-lg mt-4 border border-indigo-200">
                    <p className="text-sm text-gray-600">Total Deposit: <span className="font-semibold text-indigo-700">{total} POL</span></p>
                    <p className="text-sm text-gray-600">Rental Fee (50%): <span className="font-semibold text-green-700">{(parseFloat(total) / 2).toFixed(4)} POL</span></p>
                    <p className="text-sm text-gray-600">Guarantee (50%): <span className="font-semibold text-yellow-700">{(parseFloat(total) / 2).toFixed(4)} POL</span></p>
                  </div>
                  <button
                    onClick={handleRentClick}
                    disabled={requesting || !material.isAvailable}
                    className={`w-full py-3 px-4 rounded-full font-semibold transition-colors text-lg shadow-md mt-auto ${
                      requesting || !material.isAvailable
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 text-white'
                    }`}
                  >
                    {user ? (requesting ? 'Processing...' : 'Request Rental') : 'Login to Rent'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Catalog; 