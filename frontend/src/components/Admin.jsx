import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getContract, getRentalDetails } from '../utils/contract';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircleIcon, XCircleIcon, ClockIcon, CubeIcon, UserGroupIcon, ArrowPathIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  returned: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

function Admin() {
  const { user, token } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rentalDuration, setRentalDuration] = useState(1);
  const [updatingDuration, setUpdatingDuration] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', price: '', filename: '', ipfsHash: '' });
  const [allRentals, setAllRentals] = useState([]);

  const loadRentals = async () => {
    try {
      setLoading(true);
      setError('');
      const contract = await getContract();
      
      // Get the rental count and duration
      const [rentalCount, duration] = await Promise.all([
        contract.rentalCount(),
        contract.rentalDurationSeconds()
      ]);
      
      setRentalDuration(Number(duration));
      console.log('Rental count:', Number(rentalCount));
      
      if (Number(rentalCount) === 0) {
        setRentals([]);
        return;
      }

      const rentalPromises = [];
      for (let i = 1; i <= Number(rentalCount); i++) {
        rentalPromises.push(getRentalDetails(i));
      }
      
      const rentalData = await Promise.all(rentalPromises);
      setRentals(rentalData);
    } catch (err) {
      console.error('Error loading rentals:', err);
      setError('Failed to load rentals. Please make sure you are connected to the correct network and the contract is deployed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRentals();
  }, []);

  const handleApprove = async (rentalId, dbRentalId) => {
    try {
      setLoading(true);
      setError('');
      const contract = await getContract();
      const tx = await contract.approveRental(rentalId);
      await tx.wait();
      // Update backend status
      if (token && dbRentalId) {
        await fetch(`http://localhost:5000/rentals/${dbRentalId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'approved' })
        });
      }
      await loadRentals();
      await loadAllRentals();
    } catch (err) {
      console.error('Error approving rental:', err);
      setError('Failed to approve rental. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (rentalId) => {
    try {
      setLoading(true);
      setError('');
      const contract = await getContract();
      const tx = await contract.rejectRental(rentalId);
      await tx.wait();
      await loadRentals();
    } catch (err) {
      console.error('Error rejecting rental:', err);
      setError('Failed to reject rental. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReturn = async (rentalId, dbRentalId) => {
    try {
      setLoading(true);
      setError('');
      const contract = await getContract();
      const tx = await contract.confirmReturn(rentalId);
      await tx.wait();
      // Update backend status
      if (token && dbRentalId) {
        await fetch(`http://localhost:5000/rentals/${dbRentalId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'returned' })
        });
      }
      await loadRentals();
      await loadAllRentals();
    } catch (err) {
      console.error('Error confirming return:', err);
      setError('Failed to confirm return. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDuration = async () => {
    try {
      setUpdatingDuration(true);
      setError('');
      const contract = await getContract();
      const tx = await contract.setRentalDurationSeconds(rentalDuration);
      await tx.wait();
      alert('Rental duration updated successfully!');
    } catch (err) {
      console.error('Error updating rental duration:', err);
      setError('Failed to update rental duration. Please try again.');
    } finally {
      setUpdatingDuration(false);
    }
  };

  // Load equipment for management
  const loadEquipment = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('http://localhost:5000/equipment');
      if (!response.ok) throw new Error('Failed to fetch equipment');
      const data = await response.json();
      setEquipment(data);
    } catch (err) {
      setError('Failed to load equipment.');
    } finally {
      setLoading(false);
    }
  };

  // Load all rentals for admin traceability
  const loadAllRentals = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('http://localhost:5000/rentals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch rentals');
      const data = await response.json();
      setAllRentals(data);
    } catch (err) {
      setError('Failed to load rentals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipment();
    if (user && user.role === 'admin') {
      loadAllRentals();
    }
  }, [user]);

  // Delete equipment
  const handleDelete = async (materialId) => {
    if (!window.confirm('Are you sure you want to delete this equipment?')) return;
    try {
      setLoading(true);
      setError('');
      await fetch(`http://localhost:5000/equipment/${materialId}`, { method: 'DELETE' });
      await loadEquipment();
    } catch (err) {
      setError('Failed to delete equipment.');
    } finally {
      setLoading(false);
    }
  };

  // Edit equipment
  const openEditModal = (item) => {
    setEditItem(item);
    setEditForm({
      name: item.name,
      description: item.description,
      price: item.price,
      filename: item.filename,
      ipfsHash: item.ipfsHash
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      // 1. Update backend
      await fetch(`http://localhost:5000/equipment/${editItem.materialId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      // 2. Sync to blockchain
      try {
        const contract = await getContract();
        const priceInWei = ethers.parseEther(editForm.price.toString());
        const tx = await contract.setMaterialDeposit(editItem.materialId, priceInWei);
        await tx.wait();
      } catch (err) {
        alert('Warning: Equipment updated in backend, but failed to sync to blockchain. ' + (err.reason || err.message));
      }
      setEditItem(null);
      await loadEquipment();
    } catch (err) {
      setError('Failed to update equipment.');
    } finally {
      setLoading(false);
    }
  };

  // Dashboard stats
  const totalEquipment = equipment.length;
  const totalRentals = allRentals.length;
  const activeRentals = allRentals.filter(r => r.status === 'approved').length;
  const pendingRentals = allRentals.filter(r => r.status === 'pending').length;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100">
        <ArrowPathIcon className="w-16 h-16 animate-spin text-indigo-400 mb-4" />
        <h2 className="text-3xl font-bold text-indigo-700 mb-2">Loading Admin Dashboard...</h2>
        <p className="text-gray-500">Please wait while we fetch the latest data.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 pb-16">
      {/* Hero Banner */}
      <div className="relative h-48 flex items-center justify-center mb-10 overflow-hidden rounded-b-3xl shadow-lg" style={{backgroundImage: "url('/william-thomas-ny6tO4ItOEY-unsplash.jpg')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-blue-900/30 backdrop-blur-sm"></div>
        <div className="relative z-10 text-center text-white max-w-xl mx-auto p-6 rounded-3xl bg-white/10 backdrop-blur-md shadow-2xl border border-white/20">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-2 drop-shadow-lg flex items-center justify-center gap-2">
            <UserGroupIcon className="w-8 h-8 text-indigo-200" /> Admin Dashboard
          </h2>
          <p className="text-lg font-light">Manage equipment, rentals, and users with full control.</p>
        </div>
      </div>
      {/* Dashboard Cards */}
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white/80 rounded-2xl shadow-xl p-6 flex flex-col items-center border border-indigo-100">
          <CubeIcon className="w-8 h-8 text-indigo-500 mb-2" />
          <div className="text-2xl font-bold text-indigo-800">{totalEquipment}</div>
          <div className="text-gray-600">Equipment</div>
        </div>
        <div className="bg-white/80 rounded-2xl shadow-xl p-6 flex flex-col items-center border border-indigo-100">
          <UserGroupIcon className="w-8 h-8 text-blue-500 mb-2" />
          <div className="text-2xl font-bold text-blue-800">{totalRentals}</div>
          <div className="text-gray-600">Total Rentals</div>
        </div>
        <div className="bg-white/80 rounded-2xl shadow-xl p-6 flex flex-col items-center border border-indigo-100">
          <CheckCircleIcon className="w-8 h-8 text-green-500 mb-2" />
          <div className="text-2xl font-bold text-green-800">{activeRentals}</div>
          <div className="text-gray-600">Active Rentals</div>
        </div>
        <div className="bg-white/80 rounded-2xl shadow-xl p-6 flex flex-col items-center border border-indigo-100">
          <ClockIcon className="w-8 h-8 text-yellow-500 mb-2" />
          <div className="text-2xl font-bold text-yellow-800">{pendingRentals}</div>
          <div className="text-gray-600">Pending</div>
        </div>
      </div>
      {/* Rentals Table */}
      <div className="bg-white/80 rounded-3xl shadow-xl overflow-hidden backdrop-blur-md border border-indigo-100 mb-12">
        <h3 className="text-2xl font-bold text-indigo-800 p-6 border-b border-indigo-100">Rental Requests</h3>
        {rentals.length === 0 ? (
          <div className="p-8 text-center text-gray-600">No rental requests found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">ID</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Material</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Renter Address</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Renter Name</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Deposit (POL)</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Date</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Status</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {rentals.map((rental) => {
                  // Find the corresponding backend rental (for user info only)
                  const dbRental = allRentals.find(r => r.materialId === rental.materialId);
                  const dbRentalId = dbRental ? dbRental._id : null;
                  // Use contract status for UI logic
                  let statusLabel = 'Pending';
                  let statusColor = statusColors['pending'];
                  if (rental.isReturned) {
                    statusLabel = 'Returned';
                    statusColor = statusColors['returned'];
                  } else if (rental.isApproved) {
                    statusLabel = 'Approved';
                    statusColor = statusColors['approved'];
                  } else if (rental.isRejected) {
                    statusLabel = 'Rejected';
                    statusColor = statusColors['rejected'];
                  }

                  const rentalDate = new Date(rental.startTime * 1000).toLocaleString();
                  // Determine the date to display based on status
                  let displayDate = '-';
                  if (rental.isApproved || rental.isReturned) {
                    displayDate = new Date(rental.startTime * 1000).toLocaleString();
                  } else if (dbRental && dbRental.createdAt) {
                    displayDate = new Date(dbRental.createdAt).toLocaleString();
                  } else {
                    displayDate = 'N/A';
                  }

                  return (
                    <tr key={rental.id} className="hover:bg-indigo-50 transition">
                      <td className="px-6 py-4 font-semibold text-indigo-800">{rental.id}</td>
                      <td className="px-6 py-4">{rental.materialId}</td>
                      <td className="px-6 py-4">{`${rental.renter.slice(0, 6)}...${rental.renter.slice(-4)}`}</td>
                      <td className="px-6 py-4">{dbRental?.user?.name || '-'}</td>
                      <td className="px-6 py-4">{rental.deposit} POL</td>
                      <td className="px-6 py-4">{displayDate}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${statusColor || 'bg-gray-100 text-gray-700'}`}>{statusLabel}</span>
                      </td>
                      <td className="px-6 py-4">
                        {/* Action buttons based on contract status */}
                        {!rental.isApproved && !rental.isRejected && !rental.isReturned && (
                          <div className="space-x-2">
                            <button
                              onClick={() => handleApprove(rental.id, dbRentalId)}
                              disabled={loading}
                              className="inline-flex items-center bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 transition"
                            >
                              <CheckCircleIcon className="w-4 h-4 mr-1" /> Approve
                            </button>
                            <button
                              onClick={() => handleReject(rental.id)}
                              disabled={loading}
                              className="inline-flex items-center bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 transition"
                            >
                              <XCircleIcon className="w-4 h-4 mr-1" /> Reject
                            </button>
                          </div>
                        )}
                        {rental.isApproved && !rental.isReturned && (
                          <button
                            onClick={() => handleConfirmReturn(rental.id, dbRentalId)}
                            disabled={loading}
                            className="inline-flex items-center bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 transition"
                          >
                            <CheckCircleIcon className="w-4 h-4 mr-1" /> Confirm Return
                          </button>
                        )}
                        {/* No actions for returned or rejected */}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Equipment Management Table */}
      <div className="bg-white/80 rounded-3xl shadow-xl overflow-hidden backdrop-blur-md border border-indigo-100 mb-12">
        <h3 className="text-2xl font-bold text-indigo-800 p-6 border-b border-indigo-100">Manage Equipment</h3>
        {equipment.length === 0 ? (
          <div className="p-8 text-center text-gray-600">No equipment found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">ID</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Name</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Description</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Price (POL)</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Image</th>
                  <th className="px-6 py-3 text-xs font-bold text-indigo-700 uppercase tracking-wider text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {equipment.map((item) => (
                  <tr key={item.materialId} className="hover:bg-indigo-50 transition">
                    <td className="px-6 py-4 font-semibold text-indigo-800">{item.materialId}</td>
                    <td className="px-6 py-4">{item.name}</td>
                    <td className="px-6 py-4">{item.description}</td>
                    <td className="px-6 py-4">{item.price}</td>
                    <td className="px-6 py-4">
                      {item.filename && item.ipfsHash && (
                        <img
                          src={`https://w3s.link/ipfs/${item.ipfsHash}/${item.filename}`}
                          alt={item.name}
                          className="h-16 w-16 object-cover rounded shadow"
                        />
                      )}
                    </td>
                    <td className="px-6 py-4 space-x-2">
                      {user && user.role === 'admin' && (
                        <>
                          <button
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center bg-yellow-500 text-white px-3 py-1 rounded-md hover:bg-yellow-600 transition"
                          >
                            <PencilSquareIcon className="w-4 h-4 mr-1" /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.materialId)}
                            className="inline-flex items-center bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 transition"
                          >
                            <TrashIcon className="w-4 h-4 mr-1" /> Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white/90 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-indigo-200 backdrop-blur-md">
            <h3 className="text-2xl font-bold mb-4 text-indigo-800 flex items-center gap-2"><PencilSquareIcon className="w-6 h-6 text-yellow-500" /> Edit Equipment</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block mb-1 font-semibold">Name</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold">Description</label>
                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold">Price (POL)</label>
                <input
                  type="number"
                  name="price"
                  min="0.0001"
                  step="0.0001"
                  value={editForm.price}
                  onChange={handleEditChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold">Image IPFS CID</label>
                <input
                  type="text"
                  name="ipfsHash"
                  value={editForm.ipfsHash}
                  onChange={handleEditChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-semibold">Image Filename</label>
                <input
                  type="text"
                  name="filename"
                  value={editForm.filename}
                  onChange={handleEditChange}
                  className="w-full border px-3 py-2 rounded"
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin; 