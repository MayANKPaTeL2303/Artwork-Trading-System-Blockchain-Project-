import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("Integration: Complete Artwork Trading Flow", function () {
  let artworkNFT;
  let marketplace;
  let owner;
  let artist;
  let seller;
  let buyer1;
  let buyer2;
  let buyer3;
  
  const ROYALTY_PERCENTAGE = 200; // 2%
  const REGISTRATION_FEE = ethers.parseEther("0.01");
  const COMMISSION_RATE = 500; // 5%
  
  beforeEach(async function () {
    [owner, artist, seller, buyer1, buyer2, buyer3] = await ethers.getSigners();
    
    // Deploy contracts
    const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
    artworkNFT = await ArtworkNFT.deploy(ROYALTY_PERCENTAGE);
    await artworkNFT.waitForDeployment();
    
    const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
    marketplace = await Marketplace.deploy(
      await artworkNFT.getAddress(),
      REGISTRATION_FEE,
      COMMISSION_RATE
    );
    await marketplace.waitForDeployment();
  });
  
  describe("Scenario 1: Artist creates and sells artwork directly", function () {
    it("Should complete full direct sale flow with royalty tracking", async function () {
      // Step 1: Artist mints artwork
      await artworkNFT.connect(artist).mintArtwork(
        artist.address,
        "Starry Night Redux",
        "Vincent",
        "Modern interpretation of classic",
        "ipfs://QmStarryNight"
      );
      
      const tokenId = 1;
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(artist.address);
      expect(await artworkNFT.getOriginalCreator(tokenId)).to.equal(artist.address);
      
      // Step 2: Artist approves marketplace and registers for direct sale
      await artworkNFT.connect(artist).approve(await marketplace.getAddress(), tokenId);
      
      const salePrice = ethers.parseEther("10.0");
      await marketplace.connect(artist).registerForDirectSale(tokenId, salePrice, {
        value: REGISTRATION_FEE
      });
      
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(await marketplace.getAddress());
      
      // Step 3: Buyer purchases artwork
      const artistBalanceBefore = await ethers.provider.getBalance(artist.address);
      const companyCommissionBefore = await marketplace.totalCommission();
      
      await marketplace.connect(buyer1).purchaseArtwork(1, { value: salePrice });
      
      // Step 4: Verify ownership transfer
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(buyer1.address);
      
      // Step 5: Verify payment distribution
      const artistBalanceAfter = await ethers.provider.getBalance(artist.address);
      const companyCommissionAfter = await marketplace.totalCommission();
      
      const commission = (salePrice * BigInt(COMMISSION_RATE)) / BigInt(10000);
      const royalty = (salePrice * BigInt(ROYALTY_PERCENTAGE)) / BigInt(10000);
      const expectedArtistPayment = salePrice - commission; // Artist gets sale minus commission (royalty goes back to artist too)
      
      expect(artistBalanceAfter - artistBalanceBefore).to.equal(expectedArtistPayment);
      expect(companyCommissionAfter - companyCommissionBefore).to.equal(commission);
    });
  });
  
  describe("Scenario 2: Secondary sale with royalty to original creator", function () {
    it("Should pay royalty to original creator on secondary sale", async function () {
      // Step 1: Artist creates and sells to first buyer
      await artworkNFT.connect(artist).mintArtwork(
        artist.address,
        "Digital Dreams",
        "Artist Name",
        "A digital masterpiece",
        "ipfs://QmDigitalDreams"
      );
      
      const tokenId = 1;
      await artworkNFT.connect(artist).approve(await marketplace.getAddress(), tokenId);
      
      const firstSalePrice = ethers.parseEther("5.0");
      await marketplace.connect(artist).registerForDirectSale(tokenId, firstSalePrice, {
        value: REGISTRATION_FEE
      });
      
      await marketplace.connect(buyer1).purchaseArtwork(1, { value: firstSalePrice });
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(buyer1.address);
      
      // Step 2: First buyer resells to second buyer (secondary market)
      await artworkNFT.connect(buyer1).approve(await marketplace.getAddress(), tokenId);
      
      const secondSalePrice = ethers.parseEther("15.0"); // Price increased!
      await marketplace.connect(buyer1).registerForDirectSale(tokenId, secondSalePrice, {
        value: REGISTRATION_FEE
      });
      
      // Track balances
      const artistBalanceBefore = await ethers.provider.getBalance(artist.address);
      const buyer1BalanceBefore = await ethers.provider.getBalance(buyer1.address);
      
      await marketplace.connect(buyer2).purchaseArtwork(2, { value: secondSalePrice });
      
      // Step 3: Verify ownership and payments
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(buyer2.address);
      
      const artistBalanceAfter = await ethers.provider.getBalance(artist.address);
      const buyer1BalanceAfter = await ethers.provider.getBalance(buyer1.address);
      
      // Calculate expected payments
      const commission = (secondSalePrice * BigInt(COMMISSION_RATE)) / BigInt(10000);
      const royalty = (secondSalePrice * BigInt(ROYALTY_PERCENTAGE)) / BigInt(10000);
      const sellerPayment = secondSalePrice - commission - royalty;
      
      // Original artist gets royalty
      expect(artistBalanceAfter - artistBalanceBefore).to.equal(royalty);
      
      // Seller (buyer1) gets payment minus commission and royalty
      expect(buyer1BalanceAfter - buyer1BalanceBefore).to.equal(sellerPayment);
    });
  });
  
  describe("Scenario 3: Auction with multiple bidders", function () {
    it("Should complete full auction flow with sealed bids", async function () {
      // Step 1: Artist creates artwork
      await artworkNFT.connect(artist).mintArtwork(
        artist.address,
        "Auction Masterpiece",
        "Famous Artist",
        "Rare collectible",
        "ipfs://QmAuctionArt"
      );
      
      const tokenId = 1;
      await artworkNFT.connect(artist).approve(await marketplace.getAddress(), tokenId);
      
      // Step 2: Register for auction
      const minBid = ethers.parseEther("1.0");
      const currentBlock = await ethers.provider.getBlock('latest');
      const startTime = currentBlock.timestamp + 10;
      const endTime = startTime + 3600;
      
      await marketplace.connect(artist).registerForAuction(
        tokenId,
        minBid,
        startTime,
        endTime,
        { value: REGISTRATION_FEE }
      );
      
      // Fast forward to auction start
      await ethers.provider.send("evm_increaseTime", [15]);
      await ethers.provider.send("evm_mine");
      
      // Step 3: Multiple buyers place sealed bids
      const bid1Amount = ethers.parseEther("2.0");
      const bid2Amount = ethers.parseEther("3.5");
      const bid3Amount = ethers.parseEther("2.8");
      
      const secret1 = ethers.encodeBytes32String("secret1");
      const secret2 = ethers.encodeBytes32String("secret2");
      const secret3 = ethers.encodeBytes32String("secret3");
      
      const sealed1 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid1Amount, secret1])
      );
      const sealed2 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid2Amount, secret2])
      );
      const sealed3 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid3Amount, secret3])
      );
      
      await marketplace.connect(buyer1).placeBid(1, sealed1, { value: bid1Amount });
      await marketplace.connect(buyer2).placeBid(1, sealed2, { value: bid2Amount });
      await marketplace.connect(buyer3).placeBid(1, sealed3, { value: bid3Amount });
      
      expect(await marketplace.getBidderCount(1)).to.equal(3);
      
      // Step 4: Fast forward to auction end
      await ethers.provider.send("evm_increaseTime", [3600]);
      await ethers.provider.send("evm_mine");
      
      // Step 5: Reveal bids
      await marketplace.connect(buyer1).revealBid(1, bid1Amount, secret1);
      await marketplace.connect(buyer2).revealBid(1, bid2Amount, secret2);
      await marketplace.connect(buyer3).revealBid(1, bid3Amount, secret3);
      
      // Step 6: Track balances before finalization
      const artistBalanceBefore = await ethers.provider.getBalance(artist.address);
      const buyer1BalanceBefore = await ethers.provider.getBalance(buyer1.address);
      const buyer2BalanceBefore = await ethers.provider.getBalance(buyer2.address);
      const buyer3BalanceBefore = await ethers.provider.getBalance(buyer3.address);
      
      // Step 7: Finalize auction
      await marketplace.connect(owner).finalizeAuction(1);
      
      // Step 8: Verify winner got the NFT
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(buyer2.address); // Highest bidder
      
      // Step 9: Verify payment distribution
      const artistBalanceAfter = await ethers.provider.getBalance(artist.address);
      const buyer1BalanceAfter = await ethers.provider.getBalance(buyer1.address);
      const buyer2BalanceAfter = await ethers.provider.getBalance(buyer2.address);
      const buyer3BalanceAfter = await ethers.provider.getBalance(buyer3.address);
      
      const winningBid = bid2Amount;
      const commission = (winningBid * BigInt(COMMISSION_RATE)) / BigInt(10000);
      const royalty = (winningBid * BigInt(ROYALTY_PERCENTAGE)) / BigInt(10000);
      const artistPayment = winningBid - commission; // Artist is creator, gets sale + royalty
      
      expect(artistBalanceAfter - artistBalanceBefore).to.equal(artistPayment);
      
      // Losers get full refund
      expect(buyer1BalanceAfter - buyer1BalanceBefore).to.equal(bid1Amount);
      expect(buyer3BalanceAfter - buyer3BalanceBefore).to.equal(bid3Amount);
      
      // Winner gets refund of excess deposit (deposit - winning bid)
      expect(buyer2BalanceAfter - buyer2BalanceBefore).to.equal(BigInt(0)); // Paid winning bid
    });
  });
  
  describe("Scenario 4: Company commission withdrawal", function () {
    it("Should accumulate and withdraw commission correctly", async function () {
      // Execute multiple sales to accumulate commission
      const numSales = 3;
      const salePrice = ethers.parseEther("5.0");
      
      for (let i = 0; i < numSales; i++) {
        // Mint artwork
        await artworkNFT.connect(artist).mintArtwork(
          artist.address,
          `Artwork ${i + 1}`,
          "Artist",
          "Description",
          `ipfs://art${i + 1}`
        );
        
        const tokenId = i + 1;
        await artworkNFT.connect(artist).approve(await marketplace.getAddress(), tokenId);
        
        // Register and sell
        await marketplace.connect(artist).registerForDirectSale(tokenId, salePrice, {
          value: REGISTRATION_FEE
        });
        
        await marketplace.connect(buyer1).purchaseArtwork(i + 1, { value: salePrice });
      }
      
      // Calculate expected commission
      const commissionPerSale = (salePrice * BigInt(COMMISSION_RATE)) / BigInt(10000);
      const totalRegistrationFees = REGISTRATION_FEE * BigInt(numSales);
      const totalSalesCommission = commissionPerSale * BigInt(numSales);
      const expectedTotalCommission = totalRegistrationFees + totalSalesCommission;
      
      expect(await marketplace.totalCommission()).to.equal(expectedTotalCommission);
      
      // Withdraw commission
      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      
      const tx = await marketplace.connect(owner).withdrawCommission();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      
      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
      
      expect(ownerBalanceAfter - ownerBalanceBefore + gasUsed).to.equal(expectedTotalCommission);
      expect(await marketplace.totalCommission()).to.equal(0);
    });
  });
  
  describe("Scenario 5: Listing cancellation", function () {
    it("Should allow seller to cancel before any bids", async function () {
      // Artist creates and lists artwork
      await artworkNFT.connect(artist).mintArtwork(
        artist.address,
        "Changed My Mind",
        "Artist",
        "Description",
        "ipfs://cancelled"
      );
      
      const tokenId = 1;
      await artworkNFT.connect(artist).approve(await marketplace.getAddress(), tokenId);
      
      const salePrice = ethers.parseEther("10.0");
      await marketplace.connect(artist).registerForDirectSale(tokenId, salePrice, {
        value: REGISTRATION_FEE
      });
      
      // Verify NFT is in marketplace
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(await marketplace.getAddress());
      
      // Cancel listing
      await marketplace.connect(artist).cancelListing(1);
      
      // Verify NFT returned to artist
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(artist.address);
      
      // Verify cannot purchase cancelled listing
      await expect(
        marketplace.connect(buyer1).purchaseArtwork(1, { value: salePrice })
      ).to.be.revertedWith("Artwork not available");
    });
  });
  
  describe("Scenario 6: Multiple artworks by same artist", function () {
    it("Should handle portfolio of artworks correctly", async function () {
      const artworkCount = 5;
      const basePrice = ethers.parseEther("1.0");
      
      // Create portfolio
      for (let i = 0; i < artworkCount; i++) {
        await artworkNFT.connect(artist).mintArtwork(
          artist.address,
          `Portfolio Piece ${i + 1}`,
          "Artist Name",
          `Description ${i + 1}`,
          `ipfs://portfolio${i + 1}`
        );
      }
      
      // Verify all minted
      expect(await artworkNFT.totalSupply()).to.equal(artworkCount);
      
      // List all for sale at different prices
      for (let i = 0; i < artworkCount; i++) {
        const tokenId = i + 1;
        await artworkNFT.connect(artist).approve(await marketplace.getAddress(), tokenId);
        
        const price = basePrice * BigInt(i + 1); // Increasing prices
        await marketplace.connect(artist).registerForDirectSale(tokenId, price, {
          value: REGISTRATION_FEE
        });
      }
      
      // Buy 3 out of 5
      for (let i = 0; i < 3; i++) {
        const listingId = i + 1;
        const listing = await marketplace.getListing(listingId);
        await marketplace.connect(buyer1).purchaseArtwork(listingId, {
          value: listing.minPrice
        });
      }
      
      // Verify ownership
      expect(await artworkNFT.ownerOf(1)).to.equal(buyer1.address);
      expect(await artworkNFT.ownerOf(2)).to.equal(buyer1.address);
      expect(await artworkNFT.ownerOf(3)).to.equal(buyer1.address);
      expect(await artworkNFT.ownerOf(4)).to.equal(await marketplace.getAddress());
      expect(await artworkNFT.ownerOf(5)).to.equal(await marketplace.getAddress());
    });
  });
  
  describe("Scenario 7: Configuration updates during operation", function () {
    it("Should apply new fees and rates correctly", async function () {
      // Initial sale
      await artworkNFT.connect(artist).mintArtwork(
        artist.address,
        "First Sale",
        "Artist",
        "Description",
        "ipfs://first"
      );
      
      await artworkNFT.connect(artist).approve(await marketplace.getAddress(), 1);
      
      const salePrice = ethers.parseEther("10.0");
      await marketplace.connect(artist).registerForDirectSale(1, salePrice, {
        value: REGISTRATION_FEE
      });
      
      await marketplace.connect(buyer1).purchaseArtwork(1, { value: salePrice });
      
      const commissionAfterFirstSale = await marketplace.totalCommission();
      const expectedFirstCommission = REGISTRATION_FEE + 
        (salePrice * BigInt(COMMISSION_RATE)) / BigInt(10000);
      
      expect(commissionAfterFirstSale).to.equal(expectedFirstCommission);
      
      // Update fees
      const newRegistrationFee = ethers.parseEther("0.02");
      const newCommissionRate = 750; // 7.5%
      
      await marketplace.connect(owner).setRegistrationFee(newRegistrationFee);
      await marketplace.connect(owner).setCommissionRate(newCommissionRate);
      
      // Second sale with new fees
      await artworkNFT.connect(artist).mintArtwork(
        artist.address,
        "Second Sale",
        "Artist",
        "Description",
        "ipfs://second"
      );
      
      await artworkNFT.connect(artist).approve(await marketplace.getAddress(), 2);
      
      await marketplace.connect(artist).registerForDirectSale(2, salePrice, {
        value: newRegistrationFee
      });
      
      await marketplace.connect(buyer2).purchaseArtwork(2, { value: salePrice });
      
      const commissionAfterSecondSale = await marketplace.totalCommission();
      const expectedSecondCommission = newRegistrationFee + 
        (salePrice * BigInt(newCommissionRate)) / BigInt(10000);
      
      expect(commissionAfterSecondSale).to.equal(
        expectedFirstCommission + expectedSecondCommission
      );
    });
  });
});