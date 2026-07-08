const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("Interactions avec le Contrat", function () {
  let contract;
  let owner, recipient;
  let unlockTime;

  before(async () => {
    [owner, recipient] = await ethers.getSigners();
    
    // Générer un unlockTime valide
    const latestTime = await time.latest();
    unlockTime = latestTime + 3600; // 1 heure dans le futur

    const Contract = await ethers.getContractFactory("SmartContractSaaS");
    contract = await Contract.deploy(unlockTime);
  });

  it("Devrait créer un nouveau contrat", async () => {
    await contract.createContract(
      1,
      recipient.address,
      ethers.parseEther("1.5"),
      "QmTestHash"
    );

    const result = await contract.getContract(1);
    expect(result[0]).to.equal(recipient.address); // recipient
    expect(result[1]).to.equal(ethers.parseEther("1.5")); // amount
  });

  it("Devrait échouer avec un montant invalide", async () => {
    await expect(
      contract.createContract(
        2,
        recipient.address,
        0, // Montant invalide
        "QmInvalid"
      )
    ).to.be.revertedWith("Amount must be greater than zero");
  });
});