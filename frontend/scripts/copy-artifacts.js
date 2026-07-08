import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create contracts directory if it doesn't exist
const contractsDir = path.join(__dirname, '../src/contracts');
try {
  await fs.mkdir(contractsDir, { recursive: true });
} catch (error) {
  if (error.code !== 'EEXIST') {
    throw error;
  }
}

// Copy the contract artifacts
const sourceFile = path.join(__dirname, '../../artifacts/contracts/RentalContract.sol/RentalContract.json');
const targetFile = path.join(contractsDir, 'RentalContract.json');

try {
  await fs.copyFile(sourceFile, targetFile);
  console.log('Successfully copied contract artifacts');
} catch (error) {
  console.error('Error copying contract artifacts:', error);
  process.exit(1);
} 