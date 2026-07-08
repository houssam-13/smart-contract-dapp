const hre = require("hardhat");

async function main() {
  console.log("Setting up initial material deposits...");

  const RentalContract = await hre.ethers.getContractFactory("RentalContract");
  const rentalContract = await RentalContract.attach("0x5FbDB2315678afecb367f032d93F642f64180aa3");

  // Set deposits for each material
  const deposits = [
    { id: 1, deposit: hre.ethers.parseEther("0.1") },  // Professional Camera Kit
    { id: 2, deposit: hre.ethers.parseEther("0.15") }, // DJ Equipment Set
    { id: 3, deposit: hre.ethers.parseEther("0.08") }, // Professional Lighting Kit
    { id: 4, deposit: hre.ethers.parseEther("0.12") }, // Sound System
    { id: 5, deposit: hre.ethers.parseEther("0.2") }   // Video Production Kit
  ];

  for (const { id, deposit } of deposits) {
    console.log(`Setting deposit for material ${id}...`);
    const tx = await rentalContract.setMaterialDeposit(id, deposit);
    await tx.wait();
    console.log(`Deposit set for material ${id}: ${hre.ethers.formatEther(deposit)} ETH`);
  }

  console.log("Setup completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Setup failed:", error);
    process.exit(1);
  }); 