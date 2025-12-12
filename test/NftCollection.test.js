const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NftCollection", function () {

  async function deployFixture() {
    const [owner, addr1, addr2] = await ethers.getSigners();

    const NftCollection = await ethers.getContractFactory("NftCollection");
    const contract = await NftCollection.deploy(
      "MyNFT",
      "MNFT",
      5, // maxSupply
      "https://example.com/metadata/"
    );

    await contract.waitForDeployment();

    return { contract, owner, addr1, addr2 };
  }

  // ---------------------- MINTING TESTS ----------------------
  describe("Minting", function () {

    it("should allow the owner to mint a new token", async function () {
      const { contract, owner } = await deployFixture();

      await expect(contract.safeMint(owner.address, 1))
        .to.emit(contract, "Transfer")
        .withArgs(ethers.ZeroAddress, owner.address, 1);

      expect(await contract.totalSupply()).to.equal(1);
      expect(await contract.ownerOf(1)).to.equal(owner.address);
    });

    it("should increment totalSupply on each mint", async function () {
      const { contract, owner } = await deployFixture();

      await contract.safeMint(owner.address, 1);
      await contract.safeMint(owner.address, 2);

      expect(await contract.totalSupply()).to.equal(2);
    });

    it("should revert if a non-owner tries to mint", async function () {
      const { contract, addr1 } = await deployFixture();

    await expect(
        contract.connect(addr1).safeMint(addr1.address, 1)
    ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");

    });

    it("should revert when minting is paused", async function () {
      const { contract, owner } = await deployFixture();

      await contract.pauseMinting();

      await expect(
        contract.safeMint(owner.address, 1)
      ).to.be.revertedWith("Minting is paused");
    });

    it("should not allow minting beyond max supply", async function () {
      const { contract, owner } = await deployFixture();

      await contract.safeMint(owner.address, 1);
      await contract.safeMint(owner.address, 2);
      await contract.safeMint(owner.address, 3);
      await contract.safeMint(owner.address, 4);
      await contract.safeMint(owner.address, 5);

      await expect(
        contract.safeMint(owner.address, 6)
      ).to.be.revertedWith("Max supply reached");
    });

    it("should not allow double-minting the same tokenId", async function () {
      const { contract, owner } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      await expect(
        contract.safeMint(owner.address, 1)
      ).to.be.revertedWith("Token already minted");
    });

  });

    // ---------------------- TRANSFER TESTS ----------------------
  describe("Transfers", function () {

    it("should allow the token owner to transfer their NFT", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      await expect(
        contract.transferFrom(owner.address, addr1.address, 1)
      )
        .to.emit(contract, "Transfer")
        .withArgs(owner.address, addr1.address, 1);

      expect(await contract.ownerOf(1)).to.equal(addr1.address);
    });


    it("should allow an approved address to transfer the token", async function () {
      const { contract, owner, addr1, addr2 } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      await contract.approve(addr1.address, 1);

      await expect(
        contract.connect(addr1).transferFrom(owner.address, addr2.address, 1)
      )
        .to.emit(contract, "Transfer")
        .withArgs(owner.address, addr2.address, 1);

      expect(await contract.ownerOf(1)).to.equal(addr2.address);
    });


    it("should allow an operator to transfer tokens on behalf of the owner", async function () {
      const { contract, owner, addr1, addr2 } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      await contract.setApprovalForAll(addr1.address, true);

      await expect(
        contract.connect(addr1).transferFrom(owner.address, addr2.address, 1)
      )
        .to.emit(contract, "Transfer")
        .withArgs(owner.address, addr2.address, 1);

      expect(await contract.ownerOf(1)).to.equal(addr2.address);
    });


    it("should revert when transferring a non-existent token", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      await expect(
        contract.transferFrom(owner.address, addr1.address, 999)
      ).to.be.revertedWithCustomError(contract, "ERC721NonexistentToken");
    });

  });

    // ---------------------- APPROVAL TESTS ----------------------
  describe("Approvals", function () {

    it("should allow the owner to approve another address", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      await expect(contract.approve(addr1.address, 1))
        .to.emit(contract, "Approval")
        .withArgs(owner.address, addr1.address, 1);

      expect(await contract.getApproved(1)).to.equal(addr1.address);
    });

    it("should allow the owner to revoke approval", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      await contract.safeMint(owner.address, 1);
      await contract.approve(addr1.address, 1);

      await contract.approve(ethers.ZeroAddress, 1);

      expect(await contract.getApproved(1)).to.equal(ethers.ZeroAddress);
    });

    it("should allow owner to set and unset operator approval", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      await expect(contract.setApprovalForAll(addr1.address, true))
        .to.emit(contract, "ApprovalForAll")
        .withArgs(owner.address, addr1.address, true);

      expect(await contract.isApprovedForAll(owner.address, addr1.address))
        .to.equal(true);

      await contract.setApprovalForAll(addr1.address, false);

      expect(await contract.isApprovedForAll(owner.address, addr1.address))
        .to.equal(false);
    });

    it("approved address should be able to transfer the token", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      await contract.safeMint(owner.address, 1);
      await contract.approve(addr1.address, 1);

      await expect(
        contract.connect(addr1).transferFrom(owner.address, addr1.address, 1)
      )
        .to.emit(contract, "Transfer")
        .withArgs(owner.address, addr1.address, 1);

      expect(await contract.ownerOf(1)).to.equal(addr1.address);
    });

    it("operator should be able to transfer any token of the owner", async function () {
      const { contract, owner, addr1, addr2 } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      await contract.setApprovalForAll(addr1.address, true);

      await expect(
        contract.connect(addr1).transferFrom(owner.address, addr2.address, 1)
      )
        .to.emit(contract, "Transfer")
        .withArgs(owner.address, addr2.address, 1);

      expect(await contract.ownerOf(1)).to.equal(addr2.address);
    });

  });

    // ---------------------- METADATA TESTS ----------------------
  describe("Metadata", function () {

    it("should return the correct tokenURI for a minted token", async function () {
      const { contract, owner } = await deployFixture();

      await contract.safeMint(owner.address, 1);

      const uri = await contract.tokenURI(1);
      expect(uri).to.equal("https://example.com/metadata/1.json");
    });

    it("should use baseURI for all tokens", async function () {
      const { contract, owner } = await deployFixture();

      await contract.safeMint(owner.address, 1);
      await contract.safeMint(owner.address, 2);

      expect(await contract.tokenURI(1)).to.equal("https://example.com/metadata/1.json");
      expect(await contract.tokenURI(2)).to.equal("https://example.com/metadata/2.json");
    });

    it("should revert tokenURI for non-existent token", async function () {
      const { contract } = await deployFixture();

      await expect(
        contract.tokenURI(999)
      ).to.be.revertedWith("Token does not exist");
    });

  });

    // ---------------------- GAS USAGE TESTS ----------------------
  describe("Gas Usage", function () {

    it("mint + transfer should stay within reasonable gas limits", async function () {
      const { contract, owner, addr1 } = await deployFixture();

      // Measure mint gas
      const mintTx = await contract.safeMint(owner.address, 1);
      const mintReceipt = await mintTx.wait();
      const mintGas = mintReceipt.gasUsed;

      console.log("Mint gas used:", mintGas.toString());

      // Measure transfer gas
      const transferTx = await contract.transferFrom(owner.address, addr1.address, 1);
      const transferReceipt = await transferTx.wait();
      const transferGas = transferReceipt.gasUsed;

      console.log("Transfer gas used:", transferGas.toString());

      // Assert both are reasonable (under 200k each)
      expect(mintGas).to.be.lessThan(200000n);
      expect(transferGas).to.be.lessThan(200000n);
    });

  });

});
