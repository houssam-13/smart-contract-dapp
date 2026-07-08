import { Link, useNavigate } from 'react-router-dom';
import MetaMaskConnect from './MetaMaskConnect';
import { useAuth as useWalletAuth } from '../hooks/useAuth';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { getContractOwner } from '../utils/contract';

function Navigation() {
  const { walletAddress } = useWalletAuth();
  const { user, logout } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function checkAdmin() {
      if (walletAddress) {
        try {
          const owner = await getContractOwner();
          console.log('Contract owner:', owner);
          console.log('Connected wallet:', walletAddress);
          setIsAdmin(owner.toLowerCase() === walletAddress.toLowerCase());
        } catch (e) {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    }
    checkAdmin();
  }, [walletAddress]);

  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl shadow-lg border-b border-white/30">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center">
            <img src="/pfe logo.png" alt="Logo" className="h-16 min-w-[140px] max-w-xs object-contain" />
          </Link>
          <div className="flex items-center space-x-8">
            <div className="flex space-x-2">
              <Link
                to="/"
                className="px-4 py-2 rounded-xl font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
              >
                Home
              </Link>
              <Link
                to="/catalog"
                className="px-4 py-2 rounded-xl font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
              >
                Catalog
              </Link>
              <Link
                to="/admin"
                className="px-4 py-2 rounded-xl font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
              >
                Admin
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/add-equipment"
                  className="px-4 py-2 rounded-xl font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
                >
                  Add Equipment
                </Link>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <MetaMaskConnect />
              {user && (
                <Link
                  to="/my-rentals"
                  className="px-4 py-2 rounded-xl font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
                >
                  My Rentals
                </Link>
              )}
              {user ? (
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="bg-gray-100 text-gray-800 px-5 py-2 rounded-xl font-semibold shadow hover:bg-gray-200 transition"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-2 rounded-xl font-bold shadow hover:from-indigo-600 hover:to-purple-600 transition"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navigation; 