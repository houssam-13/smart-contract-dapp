const ethers = require('ethers');
const RentalContract = require('../src/abis/RentalContract.json');

// Polygon Mainnet RPC URL (ensure this is correct for your setup)
const RPC_URL = 'https://polygon-rpc.com'; 

// Your deployed contract address on Polygon Mainnet
const CONTRACT_ADDRESS = '0x684858f82ed55a763c2BF9F0B58EB2A269dCe0E1'; 

async function getRentalCount() {
  try {
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, RentalContract.abi, provider);

    const count = await contract.rentalCount();
    console.log('Total rentals on contract:', Number(count));
  } catch (error) {
    console.error('Error fetching rental count from contract:', error);
  }
}

getRentalCount(); 