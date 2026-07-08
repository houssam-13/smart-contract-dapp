import { create } from '@web3-storage/w3up-client';

let client;

const initializeIPFS = async () => {
  if (!client) {
    client = await create();
    
    if (!client.currentSpace()) {
      const space = await client.createSpace('smart-contract-saas');
      await client.setCurrentSpace(space.did());
    }
  }
  return client;
};

export const uploadToIPFS = async (file, options = {}) => {
  try {
    const client = await initializeIPFS();
    const result = await client.uploadFile(file, options);
    return `ipfs://${result.cid}`;
  } catch (error) {
    throw new Error(`IPFS upload failed: ${error.message}`);
  }
};