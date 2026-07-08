import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CameraIcon, ClockIcon, CheckCircleIcon, XCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { getContract, getRentalDetails } from '../utils/contract';
import { getIPFSUrl } from '../utils/ipfs';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  returned: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

function MyRentals() {
  const { token } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allEquipment, setAllEquipment] = useState([]);

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        setLoading(true);
        setError('');
        
        // 1. Fetch equipment details from backend (for material name/image)
        const equipmentResponse = await fetch('http://localhost:5000/equipment');
        if (!equipmentResponse.ok) throw new Error('Failed to fetch equipment details');
        const equipmentData = await equipmentResponse.json();
        setAllEquipment(equipmentData);

        // 2. Fetch user rentals from backend (for _id, materialId, days, createdAt)
        const rentalResponse = await fetch('http://localhost:5000/my-rentals', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!rentalResponse.ok) throw new Error('Failed to fetch rentals');
        const backendRentals = await rentalResponse.json();

        // 3. For each backend rental, fetch real-time status from smart contract
        const contract = await getContract();
        const updatedRentals = await Promise.all(backendRentals.map(async (rental) => {
          let contractStatusLabel = 'Pending';
          let contractStatusColor = statusColors['pending'];

          // Only fetch contract details if contractRentalId is present and valid
          if (typeof rental.contractRentalId === 'number' && rental.contractRentalId > 0) {
            try {
              const contractRental = await getRentalDetails(rental.contractRentalId);
              
              if (contractRental.isReturned) {
                contractStatusLabel = 'Returned';
                contractStatusColor = statusColors['returned'];
              } else if (contractRental.isApproved) {
                contractStatusLabel = 'Approved';
                contractStatusColor = statusColors['approved'];
              } else if (contractRental.isRejected) {
                contractStatusLabel = 'Rejected';
                contractStatusColor = statusColors['rejected'];
              }
            } catch (contractError) {
              console.warn(`Could not get contract details for rental ID ${rental.contractRentalId}:`, contractError.message);
              // Fallback to backend status if contract lookup fails (e.g., old rentals without contract ID or contract error)
              contractStatusLabel = rental.status.charAt(0).toUpperCase() + rental.status.slice(1);
              contractStatusColor = statusColors[rental.status] || 'bg-gray-100 text-gray-700';
            }
          } else {
            // For rentals without a contractRentalId (old rentals), use their backend status
            contractStatusLabel = rental.status.charAt(0).toUpperCase() + rental.status.slice(1);
            contractStatusColor = statusColors[rental.status] || 'bg-gray-100 text-gray-700';
          }

          return {
            ...rental,
            contractStatus: contractStatusLabel, // Store contract-derived status label
            statusColor: contractStatusColor,   // Store contract-derived status color
          };
        }));
        setRentals(updatedRentals);

      } catch (err) {
        console.error('Error loading rentals:', err);
        setError(err.message || 'Failed to load your rentals.');
      } finally {
        setLoading(false);
      }
    };
    fetchRentals();
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 pb-16">
      {/* Hero Banner */}
      <div className="relative h-48 flex items-center justify-center mb-10 overflow-hidden rounded-b-3xl shadow-lg" style={{backgroundImage: "url('/william-thomas-ny6tO4ItOEY-unsplash.jpg')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-blue-900/30 backdrop-blur-sm"></div>
        <div className="relative z-10 text-center text-white max-w-xl mx-auto p-6 rounded-3xl bg-white/10 backdrop-blur-md shadow-2xl border border-white/20">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-2 drop-shadow-lg">My Rentals</h2>
          <p className="text-lg font-light">Track your rental requests and their status in real time.</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <ArrowPathIcon className="w-12 h-12 animate-spin text-indigo-400 mb-4" />
            <div className="text-xl text-indigo-700 font-semibold">Loading your rentals...</div>
          </div>
        ) : error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>
        ) : rentals.length === 0 ? (
          <div className="text-center text-gray-600 py-16">
            <ClockIcon className="w-16 h-16 mx-auto text-indigo-300 mb-4" />
            You have not requested any rentals yet.
          </div>
        ) : (
          <div className="bg-white/80 rounded-3xl shadow-xl overflow-hidden backdrop-blur-md border border-indigo-100">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">
                    <span className="inline-flex items-center gap-1">
                      <CameraIcon className="w-4 h-4 text-indigo-400" /> Equipment
                    </span>
                  </th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">
                    <span className="inline-flex items-center gap-1">
                      <ClockIcon className="w-4 h-4 text-blue-400" /> Days
                    </span>
                  </th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Status</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Requested At</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {rentals.map((rental) => {
                  const equipmentItem = allEquipment.find(item => item.materialId === rental.materialId);
                  return (
                    <tr key={rental._id} className="hover:bg-indigo-50 transition">
                      <td className="px-6 py-4 font-semibold text-indigo-800 align-middle">
                        <span className="inline-flex items-center gap-2">
                          <CameraIcon className="w-5 h-5 text-indigo-400" />
                          {equipmentItem ? equipmentItem.name : `Material ${rental.materialId}`}
                        </span>
                      </td>
                      <td className="px-6 py-4 align-middle">
                        <span className="inline-flex items-center gap-2">
                          <ClockIcon className="w-5 h-5 text-blue-400" />
                          {rental.days}
                        </span>
                      </td>
                      <td className="px-6 py-4 align-middle">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${rental.statusColor}`}>
                          {rental.contractStatus === 'Pending' && <ClockIcon className="w-4 h-4 mr-1" />}
                          {rental.contractStatus === 'Approved' && <CheckCircleIcon className="w-4 h-4 mr-1" />}
                          {rental.contractStatus === 'Returned' && <CheckCircleIcon className="w-4 h-4 mr-1 text-green-500" />}
                          {rental.contractStatus === 'Rejected' && <XCircleIcon className="w-4 h-4 mr-1 text-red-500" />}
                          {rental.contractStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700 align-middle">
                        {new Date(rental.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRentals; 