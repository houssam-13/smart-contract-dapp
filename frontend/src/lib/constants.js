// src/lib/constants.js
import SmartContractSaaS from '../artifacts/SmartContractSaaS.json';

// Configuration principale du contrat
export const CONTRACT_CONFIG = {
  address: import.meta.env.VITE_CONTRACT_ADDRESS?.toLowerCase() ||
  '0x5fbdb2315678afecb367f032d93f642f64180aa3', // Utilisation de la variable d'environnement
  abi: SmartContractSaaS.abi,
  defaultNetwork: import.meta.env.VITE_AUTO_NETWORK_SWITCH === 'true' ? 'auto' : 'hardhat'
};

// IDs de chaînes organisés par environnement (mis à jour avec .env)
export const CHAIN_IDS = {
  DEVELOPMENT: {
    HARDHAT: Number(import.meta.env.VITE_LOCAL_CHAIN_ID), // 31337 depuis .env
    LOCAL: 1337
  },
  TESTNETS: {
    MUMBAI: 80001
  },
  MAINNETS: {
    POLYGON: 137
  }
};

// Configuration des réseaux Polygon (adaptée pour variables d'environnement)
export const POLYGON_NETWORKS = {
  MUMBAI: {
    id: 80001,
    name: "Polygon Mumbai Testnet",
    rpcUrl: "https://rpc-mumbai.maticvigil.com",
    explorer: "https://mumbai.polygonscan.com",
    currency: "POL",
    contractAddress: import.meta.env.VITE_CONTRACT_ADDRESS_MUMBAI || "" // Optionnel pour futur
  },
  MAINNET: {
    id: 137,
    name: "Polygon Mainnet",
    rpcUrl: "https://polygon-rpc.com",
    explorer: "https://polygonscan.com",
    currency: "POL",
    contractAddress: import.meta.env.VITE_CONTRACT_ADDRESS_MAINNET || "" // Optionnel pour futur
  }
};

// Utilisation de la variable d'environnement pour la chaîne par défaut
export const DEFAULT_CHAIN_ID = Number(import.meta.env.VITE_LOCAL_CHAIN_ID) || CHAIN_IDS.DEVELOPMENT.HARDHAT;

/**
 * Vérifie si l'ID de chaîne actuel est supporté (version améliorée)
 */
export const isSupportedChain = (chainId) => {
  const supportedChains = [
    DEFAULT_CHAIN_ID,
    CHAIN_IDS.TESTNETS.MUMBAI,
    CHAIN_IDS.MAINNETS.POLYGON,
    ...(import.meta.env.VITE_LOCAL_CHAIN_ID ? [Number(import.meta.env.VITE_LOCAL_CHAIN_ID)] : [])
  ];
  
  return supportedChains.includes(Number(chainId));
};
