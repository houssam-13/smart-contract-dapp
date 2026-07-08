// src/hooks/useBlockchain.js
import { ethers } from "ethers";
import { CONTRACT_CONFIG } from "@/lib/constants";

// Read-only JSON-RPC provider (avoids stale block tag issues)
const READ_RPC_URL = import.meta.env.VITE_JSON_RPC_URL || "http://127.0.0.1:8546";
const readProvider = new ethers.JsonRpcProvider(READ_RPC_URL);

// Internal helper for write operations (uses MetaMask)
async function getWriteContract() {
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(
      CONTRACT_CONFIG.address,
      CONTRACT_CONFIG.abi,
      signer
    );
  } catch (error) {
    throw new Error(`Erreur de connexion au contrat (write): ${error.message}`);
  }
}

// Internal helper for read-only operations
function getReadContract() {
  try {
    return new ethers.Contract(
      CONTRACT_CONFIG.address,
      CONTRACT_CONFIG.abi,
      readProvider
    );
  } catch (error) {
    throw new Error(`Erreur de connexion au contrat (read): ${error.message}`);
  }
}

export function useBlockchain() {
  // CREATE (write)
  const createContract = async ({ id, recipient, amount, ipfsHash }) => {
    try {
      const contract = await getWriteContract();
      const tx = await contract.createContract(
        id,
        recipient,
        ethers.parseEther(amount.toString()),
        ipfsHash
      );
      return await tx.wait();
    } catch (error) {
      throw new Error(`Échec de la création: ${error.reason || error.message}`);
    }
  };

  // READ by ID (read-only)
  const getContract = async (id) => {
    try {
      const contract = getReadContract();
      return await contract.getContract(id);
    } catch (error) {
      throw new Error(`Erreur de lecture: ${error.reason || error.message}`);
    }
  };

  // WITHDRAW (write)
  const withdrawFunds = async () => {
    try {
      const contract = await getWriteContract();
      const tx = await contract.withdraw();
      return await tx.wait();
    } catch (error) {
      throw new Error(`Retrait impossible: ${error.reason || error.message}`);
    }
  };

  return {
    createContract,
    getContract,
    withdrawFunds,
  };
}
