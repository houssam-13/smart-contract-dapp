import { ethers } from 'ethers';
import { CONTRACT_CONFIG } from '@/lib/constants';

export const getContract = async () => {
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(
    CONTRACT_CONFIG.address,
    CONTRACT_CONFIG.abi,
    signer
  );
};