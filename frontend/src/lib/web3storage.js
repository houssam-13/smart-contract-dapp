import { create, uploadFile } from '@web3-storage/w3up-client';

export const initializeStorage = async () => {
  const client = await create()
  
  // Étape 1 : Créer un espace si nécessaire
  if (!client.currentSpace()) {
    const space = await client.createSpace('smart-contract-saas')
    await client.setCurrentSpace(space.did())
  }

  // Étape 2 : Autoriser l'espace
  const email = 'votre@email.com' // Email utilisé pour Web3.Storage
  await client.authorize(email, {
    provider: 'stochastic', // Service d'autorisation
    redirectURI: 'http://localhost:5174/auth-callback' // URL de callback
  })

  return client
}