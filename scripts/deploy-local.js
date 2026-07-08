const hre = require("hardhat");

async function main() {
  const RentalContract = await hre.ethers.getContractFactory("RentalContract");
  const rentalContract = await RentalContract.deploy();

  await rentalContract.waitForDeployment();

  const address = await rentalContract.getAddress();
  console.log("RentalContract deployed to:", address);
  
  // Add some test materials
  const deposit = hre.ethers.parseEther("1.0");
  await rentalContract.setMaterialDeposit(1, deposit);
  await rentalContract.setMaterialDeposit(2, deposit);
  await rentalContract.setMaterialDeposit(3, deposit);
  
  console.log("Test materials added with deposit:", hre.ethers.formatEther(deposit), "ETH");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}); 