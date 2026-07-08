import { ethers } from 'ethers';
import RentalContract from '../abis/RentalContract.json';
// Contract address will be updated after deployment
const CONTRACT_ADDRESS = '0x684858f82ed55a763c2BF9F0B58EB2A269dCe0E1';

export async function getContract() {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('Please install MetaMask to use this feature');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, RentalContract.abi, signer);
}

export async function getRentalDetails(rentalId) {
  try {
    const contract = await getContract();
    if (typeof rentalId !== 'number' || rentalId <= 0) {
      throw new Error(`Invalid rental ID provided: ${rentalId}`);
    }
    const rental = await contract.rentals(rentalId);
    
    if (!rental || rental.renter === '0x0000000000000000000000000000000000000000') {
      throw new Error(`Rental with ID ${rentalId} not found on contract or is an empty entry.`);
    }
    
    const status = Number(rental.status);
    return {
      id: Number(rentalId),
      materialId: Number(rental.materialId),
      renter: rental.renter,
      deposit: ethers.formatEther(rental.deposit),
      startTime: Number(rental.startTime),
      endTime: Number(rental.endTime),
      status,
      isApproved: status === 1,
      isRejected: status === 2,
      isReturned: status === 3,
      // isDepositReturned: rental.isDepositReturned, // Remove or update if not in struct
      // timestamp: new Date(Number(rental.timestamp) * 1000).toLocaleString() // Remove if not in struct
    };
  } catch (error) {
    console.error('Error getting rental details:', error);
    throw new Error('Failed to get rental details');
  }
}

export async function getRentalDuration() {
  try {
    const contract = await getContract();
    const duration = await contract.rentalDurationSeconds();
    return Number(duration);
  } catch (error) {
    console.error('Error getting rental duration:', error);
    throw new Error('Failed to get rental duration');
  }
}

export async function setRentalDuration(seconds) {
  try {
    const contract = await getContract();
    const tx = await contract.setRentalDurationSeconds(seconds);
    await tx.wait();
    return true;
  } catch (error) {
    console.error('Error setting rental duration:', error);
    throw new Error('Failed to set rental duration');
  }
}

export async function getContractOwner() {
  const contract = await getContract();
  return await contract.owner();
} 