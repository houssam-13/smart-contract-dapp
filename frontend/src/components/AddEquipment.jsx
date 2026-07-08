import { useState } from 'react';
import { getIPFSUrl } from '../utils/ipfs';
import { ethers } from 'ethers';
import { getContract } from '../utils/contract';
import { CameraIcon, CurrencyDollarIcon, DocumentTextIcon, IdentificationIcon, LinkIcon } from '@heroicons/react/24/outline';

function AddEquipment() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [cid, setCid] = useState('');
  const [filename, setFilename] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !description || !cid || !filename || !price) {
      setError('Please fill in all fields, provide a valid IPFS CID, and the filename.');
      return;
    }

    setUploading(true);
    try {
      // 1. Send equipment data to backend
      const response = await fetch('http://localhost:5000/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          ipfsHash: cid,
          filename,
          price,
          imageUrl: `https://w3s.link/ipfs/${cid}/${filename}`
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save equipment to backend');
      }

      const equipment = await response.json();

      // 2. Call setMaterialDeposit on the contract
      const contract = await getContract();
      const materialId = equipment.materialId;
      const priceInWei = ethers.parseEther(price);
      const tx = await contract.setMaterialDeposit(materialId, priceInWei);
      await tx.wait();

      setSuccess('Equipment added successfully!');
      // Reset form
      setName('');
      setDescription('');
      setPrice('');
      setCid('');
      setFilename('');
    } catch (err) {
      setError(err.message || 'Failed to add equipment. Please try again.');
      console.error('Error adding equipment:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 pb-16">
      {/* Hero Banner */}
      <div className="relative h-40 flex items-center justify-center mb-10 overflow-hidden rounded-b-3xl shadow-lg" style={{backgroundImage: "url('/william-thomas-ny6tO4ItOEY-unsplash.jpg')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-blue-900/30 backdrop-blur-sm"></div>
        <div className="relative z-10 text-center text-white max-w-xl mx-auto p-6 rounded-3xl bg-white/10 backdrop-blur-md shadow-2xl border border-white/20">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-2 drop-shadow-lg flex items-center justify-center gap-2">
            <CameraIcon className="w-8 h-8 text-indigo-200" /> Add New Equipment
          </h2>
          <p className="text-lg font-light">Add new equipment to the catalog and set its price and image.</p>
        </div>
      </div>
      <div className="max-w-xl mx-auto p-8 rounded-3xl shadow-2xl border border-white/30 bg-white/70 backdrop-blur-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Name</label>
            <div className="relative">
              <IdentificationIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition"
                required
              />
            </div>
          </div>
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Description</label>
            <div className="relative">
              <DocumentTextIcon className="w-5 h-5 absolute left-3 top-3 text-indigo-300" />
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition min-h-[80px]"
                required
              />
            </div>
          </div>
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Price (in POL)</label>
            <div className="relative">
              <CurrencyDollarIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input
                type="number"
                min="0.0001"
                step="0.0001"
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition"
                required
              />
            </div>
          </div>
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Image IPFS CID</label>
            <div className="relative">
              <LinkIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input
                type="text"
                value={cid}
                onChange={e => setCid(e.target.value)}
                className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition"
                placeholder="Paste the IPFS CID here"
                required
              />
            </div>
            <p className="text-sm text-gray-500 mt-1">Upload your image using the CLI and paste the returned CID here.</p>
          </div>
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Image Filename</label>
            <div className="relative">
              <CameraIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input
                type="text"
                value={filename}
                onChange={e => setFilename(e.target.value)}
                className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition"
                placeholder="e.g. 0062562_drone-p30-pihot-proffessionelle-reel-ultra-hd_550.jpeg"
                required
              />
            </div>
            <p className="text-sm text-gray-500 mt-1">Paste the exact filename as shown in the IPFS folder index.</p>
          </div>
          {cid && filename && (
            <div className="mt-4">
              <div className="font-semibold mb-1">Image Preview:</div>
              <img
                src={`https://w3s.link/ipfs/${cid}/${filename}`}
                alt="Equipment Preview"
                className="max-h-48 rounded shadow border"
                onError={e => { e.target.style.display = 'none'; }}
              />
              <div className="break-all text-xs mt-1">{`https://w3s.link/ipfs/${cid}/${filename}`}</div>
            </div>
          )}
          {error && (
            <div className="text-red-600 mb-4 p-3 bg-red-50 rounded">
              {error}
            </div>
          )}
          {success && (
            <div className="text-green-600 mb-4 p-3 bg-green-50 rounded">
              {success}
            </div>
          )}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold shadow-lg hover:from-indigo-600 hover:to-purple-600 transition text-lg disabled:bg-indigo-200 disabled:text-gray-400"
            disabled={uploading}
          >
            {uploading ? 'Adding...' : 'Add Equipment'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddEquipment; 