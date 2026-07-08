const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RentalContract", function () {
  let rentalContract;
  let owner;
  let renter;
  let materialId = 1;
  let deposit = ethers.parseEther("1.0");

  beforeEach(async function () {
    [owner, renter] = await ethers.getSigners();
    const RentalContract = await ethers.getContractFactory("RentalContract");
    rentalContract = await RentalContract.deploy();
    await rentalContract.waitForDeployment();
    
    // Set deposit for material in beforeEach to ensure it's available for all tests
    await rentalContract.setMaterialDeposit(materialId, deposit);
  });

  it("Should set material deposit correctly", async function () {
    expect(await rentalContract.materialDeposits(materialId)).to.equal(deposit);
  });

  it("Should allow rental request with correct deposit", async function () {
    await expect(rentalContract.connect(renter).requestRental(materialId, { value: deposit }))
      .to.emit(rentalContract, "RentalRequested");
  });

  it("Should reject rental request with insufficient deposit", async function () {
    await expect(rentalContract.connect(renter).requestRental(materialId, { value: ethers.parseEther("0.5") }))
      .to.be.revertedWith("Insufficient deposit");
  });

  describe("Rental Request", function () {
    it("Should allow a renter to request a rental", async function () {
      await expect(rentalContract.connect(renter).requestRental(materialId, { value: deposit }))
        .to.emit(rentalContract, "RentalRequested")
        .withArgs(1, materialId, renter.address, deposit);

      const rental = await rentalContract.getRental(1);
      expect(rental.materialId).to.equal(materialId);
      expect(rental.renter).to.equal(renter.address);
      expect(rental.deposit).to.equal(deposit);
    });

    it("Should not allow rental request with insufficient deposit", async function () {
      const insufficientDeposit = ethers.parseEther("0.5");
      await expect(
        rentalContract.connect(renter).requestRental(materialId, { value: insufficientDeposit })
      ).to.be.revertedWith("Insufficient deposit");
    });
  });

  describe("Rental Approval", function () {
    beforeEach(async function () {
      await rentalContract.connect(renter).requestRental(materialId, { value: deposit });
    });

    it("Should allow owner to approve rental", async function () {
      await expect(rentalContract.connect(owner).approveRental(1))
        .to.emit(rentalContract, "RentalApproved")
        .withArgs(1);

      const rental = await rentalContract.getRental(1);
      expect(rental.isApproved).to.be.true;
    });

    it("Should allow owner to reject rental", async function () {
      await expect(rentalContract.connect(owner).rejectRental(1))
        .to.emit(rentalContract, "RentalRejected")
        .withArgs(1);

      const rental = await rentalContract.getRental(1);
      expect(rental.isRejected).to.be.true;
    });
  });

  describe("Rental Return", function () {
    beforeEach(async function () {
      await rentalContract.connect(renter).requestRental(materialId, { value: deposit });
      await rentalContract.connect(owner).approveRental(1);
    });

    it("Should not allow return before rental period ends", async function () {
      await expect(rentalContract.connect(owner).confirmReturn(1))
        .to.be.revertedWith("Rental period not ended");
    });

    it("Should allow return after rental period ends", async function () {
      // Increase time by 8 days
      await ethers.provider.send("evm_increaseTime", [8 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine");

      await expect(rentalContract.connect(owner).confirmReturn(1))
        .to.emit(rentalContract, "RentalReturned")
        .withArgs(1);

      const rental = await rentalContract.getRental(1);
      expect(rental.isReturned).to.be.true;
      expect(rental.isDepositReturned).to.be.true;
    });
  });
}); 