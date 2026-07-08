import * as w3up from '@web3-storage/w3up-client';

// Set your Web3.Storage Space DID here
const SPACE_DID = 'did:key:z6MkqLaDPMYt3XKNFN8mJ4ffR5ssSHtKSsUt4r48diyt9eck';

let clientPromise;

async function getClient() {
  if (!clientPromise) {
    clientPromise = w3up.create();
    const client = await clientPromise;
    await client.setCurrentSpace(SPACE_DID);
  }
  return clientPromise;
}

export async function uploadToIPFS(file) {
  try {
    const client = await getClient();
    const cid = await client.uploadFile(file);
    return cid.toString();
  } catch (error) {
    console.error('Error uploading to IPFS:', error);
    throw new Error('Failed to upload file to IPFS. Please try again.');
  }
}

export function getIPFSUrl(cid) {
  return `https://w3s.link/ipfs/${cid}`;
} 