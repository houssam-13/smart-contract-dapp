import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceDir = path.join(__dirname, '..', '..', 'artifacts', 'contracts');
const targetDir = path.join(__dirname, '..', 'src', 'contracts');

// Create target directory if it doesn't exist
if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

// Copy contract artifacts
const contractFiles = ['RentalContract.sol'];
contractFiles.forEach(contract => {
    const contractName = contract.replace('.sol', '');
    const sourcePath = path.join(sourceDir, contractName + '.json');
    const targetPath = path.join(targetDir, contractName + '.json');

    if (fs.existsSync(sourcePath)) {
        fs.copyFileSync(sourcePath, targetPath);
        console.log(`Copied ${contractName}.json to frontend/src/contracts/`);
    } else {
        console.warn(`Warning: ${sourcePath} not found`);
    }
}); 