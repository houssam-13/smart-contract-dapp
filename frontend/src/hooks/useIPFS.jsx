import { useState } from 'react';
import { Web3Storage } from 'web3.storage';

export const useIPFS = () => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [ipfsError, setIpfsError] = useState(null);
  
  const client = new Web3Storage({ 
    token: import.meta.env.VITE_WEB3STORAGE_TOKEN 
  });

  const uploadToIPFS = async (file) => {
    try {
      setIpfsError(null);
      setUploadProgress(0);

      const onRootCidReady = (cid) => {
        console.log('CID généré:', cid);
      };

      const onStoredChunk = (bytes) => {
        setUploadProgress(prev => Math.min(prev + (bytes / file.size * 100), 100));
      };

      const cid = await client.put([file], { 
        wrapWithDirectory: false,
        onRootCidReady,
        onStoredChunk
      });

      return `ipfs://${cid}/${file.name}`;
    } catch (error) {
      setIpfsError('Échec du téléversement IPFS');
      throw error;
    } finally {
      setUploadProgress(0);
    }
  };

  return { uploadToIPFS, uploadProgress, ipfsError };
};