const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("SmartContractSaaS", function () {
  let contract;
  let unlockTime;
  let owner;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();
    
    const latestTime = await time.latest();
    unlockTime = latestTime + 3600; // Standardisation à 1 heure

    const SmartContractSaaS = await ethers.getContractFactory("SmartContractSaaS");
    contract = await SmartContractSaaS.deploy(unlockTime);
  });

  it("Should store the correct unlockTime", async function () {
    expect(await contract.unlockTime()).to.equal(unlockTime);
  });

  it("Should set the right owner", async function () {
    expect(await contract.owner()).to.equal(owner.address);
  });

  it("Should fail if unlockTime is in the past", async function () {
    const pastTime = (await time.latest()) - 1;
    await expect(
      ethers.getContractFactory("SmartContractSaaS")
        .then(factory => factory.deploy(pastTime))
    ).to.be.revertedWith("Unlock time should be in the future");
  });
});