import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("ArtworkMarketplace", function () {
  let artworkNFT;
  let marketplace;
  let owner;
  let seller;
  let buyer1;
  let buyer2;
  let buyer3;
  
  const ROYALTY_PERCENTAGE = 200; // 2%
  const REGISTRATION_FEE = ethers.parseEther("0.01");
  const COMMISSION_RATE = 500; // 5%
  
  const ARTWORK_DATA = {
    title: "Test Artwork",
    artist: "Test Artist",
    description: "Test Description",
    imageURI: "ipfs://test123"
  };
  
  beforeEach(async function () {
    [owner, seller, buyer1, buyer2, buyer3] = await ethers.getSigners();
    
    // Deploy ArtworkNFT
    const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
    artworkNFT = await ArtworkNFT.deploy(ROYALTY_PERCENTAGE);
    await artworkNFT.waitForDeployment();
    
    // Deploy Marketplace
    const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
    marketplace = await Marketplace.deploy(
      await artworkNFT.getAddress(),
      REGISTRATION_FEE,
      COMMISSION_RATE
    );
    await marketplace.waitForDeployment();
  });
  
  describe("Deployment", function () {
    it("Should set correct NFT contract address", async function () {
      expect(await marketplace.artworkNFT()).to.equal(await artworkNFT.getAddress());
    });
    
    it("Should set correct registration fee", async function () {
      expect(await marketplace.registrationFee()).to.equal(REGISTRATION_FEE);
    });
    
    it("Should set correct commission rate", async function () {
      expect(await marketplace.commissionRate()).to.equal(COMMISSION_RATE);
    });
    
    it("Should reject zero address for NFT contract", async function () {
      const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
      await expect(
        Marketplace.deploy(ethers.ZeroAddress, REGISTRATION_FEE, COMMISSION_RATE)
      ).to.be.revertedWith("Invalid NFT contract address");
    });
    
    it("Should reject commission rate above maximum", async function () {
      const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
      await expect(
        Marketplace.deploy(await artworkNFT.getAddress(), REGISTRATION_FEE, 2100)
      ).to.be.revertedWith("Commission rate too high");
    });
  });
  
  describe("Direct Sale Registration", function () {
    let tokenId;
    
    beforeEach(async function () {
      // Mint artwork to seller
      const tx = await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      const receipt = await tx.wait();
      tokenId = 1;
      
      // Approve marketplace to transfer NFT
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), tokenId);
    });
    
    it("Should register artwork for direct sale", async function () {
      const minPrice = ethers.parseEther("1.0");
      
      await expect(
        marketplace.connect(seller).registerForDirectSale(tokenId, minPrice, {
          value: REGISTRATION_FEE
        })
      )
        .to.emit(marketplace, "ArtworkRegistered")
        .withArgs(1, tokenId, seller.address, minPrice, 0); // 0 = DIRECT
      
      const listing = await marketplace.getListing(1);
      expect(listing.tokenId).to.equal(tokenId);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.minPrice).to.equal(minPrice);
      expect(listing.saleType).to.equal(0); // DIRECT
      expect(listing.status).to.equal(0); // REGISTERED
    });
    
    it("Should transfer NFT to marketplace on registration", async function () {
      const minPrice = ethers.parseEther("1.0");
      
      await marketplace.connect(seller).registerForDirectSale(tokenId, minPrice, {
        value: REGISTRATION_FEE
      });
      
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(await marketplace.getAddress());
    });
    
    it("Should add registration fee to commission", async function () {
      const minPrice = ethers.parseEther("1.0");
      
      await marketplace.connect(seller).registerForDirectSale(tokenId, minPrice, {
        value: REGISTRATION_FEE
      });
      
      expect(await marketplace.totalCommission()).to.equal(REGISTRATION_FEE);
    });
    
    it("Should reject insufficient registration fee", async function () {
      const minPrice = ethers.parseEther("1.0");
      
      await expect(
        marketplace.connect(seller).registerForDirectSale(tokenId, minPrice, {
          value: ethers.parseEther("0.005")
        })
      ).to.be.revertedWith("Insufficient registration fee");
    });
    
    it("Should reject zero minimum price", async function () {
      await expect(
        marketplace.connect(seller).registerForDirectSale(tokenId, 0, {
          value: REGISTRATION_FEE
        })
      ).to.be.revertedWith("Minimum price must be greater than zero");
    });
    
    it("Should reject if not token owner", async function () {
      const minPrice = ethers.parseEther("1.0");
      
      await expect(
        marketplace.connect(buyer1).registerForDirectSale(tokenId, minPrice, {
          value: REGISTRATION_FEE
        })
      ).to.be.revertedWith("Not the token owner");
    });
  });
  
  describe("Direct Sale Purchase", function () {
    let tokenId;
    let listingId;
    let minPrice;
    
    beforeEach(async function () {
      // Mint and register artwork
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      tokenId = 1;
      
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), tokenId);
      
      minPrice = ethers.parseEther("1.0");
      await marketplace.connect(seller).registerForDirectSale(tokenId, minPrice, {
        value: REGISTRATION_FEE
      });
      listingId = 1;
    });
    
    it("Should allow buyer to purchase artwork", async function () {
      await expect(
        marketplace.connect(buyer1).purchaseArtwork(listingId, {
          value: minPrice
        })
      )
        .to.emit(marketplace, "ArtworkPurchased")
        .withArgs(listingId, tokenId, buyer1.address, seller.address, minPrice);
      
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(buyer1.address);
    });
    
    it("Should distribute payment correctly", async function () {
      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);
      const totalPrice = minPrice;
      
      await marketplace.connect(buyer1).purchaseArtwork(listingId, {
        value: totalPrice
      });
      
      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
      
      // Calculate expected payment
      const commission = (totalPrice * BigInt(COMMISSION_RATE)) / BigInt(10000);
      const royalty = (totalPrice * BigInt(ROYALTY_PERCENTAGE)) / BigInt(10000);
      const expectedPayment = totalPrice - commission - royalty + royalty; // seller is creator
      
      expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(expectedPayment);
    });
    
    it("Should update listing status to SOLD", async function () {
      await marketplace.connect(buyer1).purchaseArtwork(listingId, {
        value: minPrice
      });
      
      const listing = await marketplace.getListing(listingId);
      expect(listing.status).to.equal(1); // SOLD
    });
    
    it("Should reject insufficient payment", async function () {
      await expect(
        marketplace.connect(buyer1).purchaseArtwork(listingId, {
          value: ethers.parseEther("0.5")
        })
      ).to.be.revertedWith("Insufficient payment");
    });
    
    it("Should reject seller buying own artwork", async function () {
      await expect(
        marketplace.connect(seller).purchaseArtwork(listingId, {
          value: minPrice
        })
      ).to.be.revertedWith("Seller cannot buy own artwork");
    });
    
    it("Should reject purchase of already sold artwork", async function () {
      await marketplace.connect(buyer1).purchaseArtwork(listingId, {
        value: minPrice
      });
      
      await expect(
        marketplace.connect(buyer2).purchaseArtwork(listingId, {
          value: minPrice
        })
      ).to.be.revertedWith("Artwork not available");
    });
  });
  
  describe("Auction Registration", function () {
    let tokenId;
    
    beforeEach(async function () {
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      tokenId = 1;
      
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), tokenId);
    });
    
    it("Should register artwork for auction", async function () {
      const minBid = ethers.parseEther("1.0");
      const startTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const endTime = startTime + 86400; // 24 hours after start
      
      await expect(
        marketplace.connect(seller).registerForAuction(
          tokenId,
          minBid,
          startTime,
          endTime,
          { value: REGISTRATION_FEE }
        )
      )
        .to.emit(marketplace, "ArtworkRegistered")
        .withArgs(1, tokenId, seller.address, minBid, 1) // 1 = AUCTION
        .and.to.emit(marketplace, "AuctionCreated")
        .withArgs(1, startTime, endTime, minBid);
    });
    
    it("Should store auction details correctly", async function () {
      const minBid = ethers.parseEther("1.0");
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;
      
      await marketplace.connect(seller).registerForAuction(
        tokenId,
        minBid,
        startTime,
        endTime,
        { value: REGISTRATION_FEE }
      );
      
      const auction = await marketplace.getAuction(1);
      expect(auction.startTime).to.equal(startTime);
      expect(auction.endTime).to.equal(endTime);
      expect(auction.minBid).to.equal(minBid);
      expect(auction.highestBidder).to.equal(ethers.ZeroAddress);
      expect(auction.highestBid).to.equal(0);
      expect(auction.finalized).to.be.false;
    });
    
    it("Should reject if start time is in the past", async function () {
      const minBid = ethers.parseEther("1.0");
      const startTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const endTime = startTime + 86400;
      
      await expect(
        marketplace.connect(seller).registerForAuction(
          tokenId,
          minBid,
          startTime,
          endTime,
          { value: REGISTRATION_FEE }
        )
      ).to.be.revertedWith("Start time must be in the future");
    });
    
    it("Should reject if end time is before start time", async function () {
      const minBid = ethers.parseEther("1.0");
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime - 1;
      
      await expect(
        marketplace.connect(seller).registerForAuction(
          tokenId,
          minBid,
          startTime,
          endTime,
          { value: REGISTRATION_FEE }
        )
      ).to.be.revertedWith("End time must be after start time");
    });
    
    it("Should reject if auction duration exceeds 30 days", async function () {
      const minBid = ethers.parseEther("1.0");
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + (31 * 86400); // 31 days
      
      await expect(
        marketplace.connect(seller).registerForAuction(
          tokenId,
          minBid,
          startTime,
          endTime,
          { value: REGISTRATION_FEE }
        )
      ).to.be.revertedWith("Auction too long");
    });
  });
  
describe("Sealed Bid Auction", function () {
    let tokenId;
    let listingId;
    let minBid;
    let startTime;
    let endTime;
    
    beforeEach(async function () {
      // Mint and register for auction
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      tokenId = 1;
      
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), tokenId);
      
      minBid = ethers.parseEther("1.0");
      
      // Get current block timestamp
      const currentBlock = await ethers.provider.getBlock('latest');
      const currentTime = currentBlock.timestamp;
      
      startTime = currentTime + 5; // Start in 5 seconds
      endTime = currentTime + 3600; // End in 1 hour
      
      await marketplace.connect(seller).registerForAuction(
        tokenId,
        minBid,
        startTime,
        endTime,
        { value: REGISTRATION_FEE }
      );
      listingId = 1;
      
      // Mine blocks to reach auction start time
      await ethers.provider.send("evm_increaseTime", [10]);
      await ethers.provider.send("evm_mine");
    });
    
    it("Should allow placing sealed bids", async function () {
      const bidAmount = ethers.parseEther("1.5");
      const secret = ethers.encodeBytes32String("secret1");
      const sealedBid = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(
          ["uint256", "bytes32"],
          [bidAmount, secret]
        )
      );
      
      await expect(
        marketplace.connect(buyer1).placeBid(listingId, sealedBid, {
          value: bidAmount
        })
      )
        .to.emit(marketplace, "BidPlaced")
        .withArgs(listingId, buyer1.address, sealedBid, bidAmount);
    });
    
    it("Should track multiple bidders", async function () {
      const bid1 = ethers.parseEther("1.5");
      const bid2 = ethers.parseEther("2.0");
      const secret1 = ethers.encodeBytes32String("secret1");
      const secret2 = ethers.encodeBytes32String("secret2");
      
      const sealed1 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid1, secret1])
      );
      const sealed2 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid2, secret2])
      );
      
      await marketplace.connect(buyer1).placeBid(listingId, sealed1, { value: bid1 });
      await marketplace.connect(buyer2).placeBid(listingId, sealed2, { value: bid2 });
      
      expect(await marketplace.getBidderCount(listingId)).to.equal(2);
      
      const bidders = await marketplace.getBidders(listingId);
      expect(bidders).to.have.lengthOf(2);
      expect(bidders[0]).to.equal(buyer1.address);
      expect(bidders[1]).to.equal(buyer2.address);
    });
    
    it("Should reject bid before auction starts", async function () {
      // Create new auction that hasn't started
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        "Art2",
        "Artist2",
        "Desc2",
        "ipfs://test2"
      );
      const newTokenId = 2;
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), newTokenId);
      
      const currentBlock = await ethers.provider.getBlock('latest');
      const futureStart = currentBlock.timestamp + 3600;
      const futureEnd = futureStart + 86400;
      
      await marketplace.connect(seller).registerForAuction(
        newTokenId,
        minBid,
        futureStart,
        futureEnd,
        { value: REGISTRATION_FEE }
      );
      
      const sealed = ethers.keccak256(ethers.toUtf8Bytes("test"));
      
      await expect(
        marketplace.connect(buyer1).placeBid(2, sealed, { value: minBid })
      ).to.be.revertedWith("Auction not started");
    });
    
    it("Should reject seller bidding on own auction", async function () {
      const sealed = ethers.keccak256(ethers.toUtf8Bytes("test"));
      
      await expect(
        marketplace.connect(seller).placeBid(listingId, sealed, { value: minBid })
      ).to.be.revertedWith("Seller cannot bid");
    });
    
    it("Should reject duplicate bids from same address", async function () {
      const sealed = ethers.keccak256(ethers.toUtf8Bytes("test"));
      
      await marketplace.connect(buyer1).placeBid(listingId, sealed, { value: minBid });
      
      await expect(
        marketplace.connect(buyer1).placeBid(listingId, sealed, { value: minBid })
      ).to.be.revertedWith("Bid already placed");
    });
  });
  
  describe("Bid Reveal and Auction Finalization", function () {
    let tokenId;
    let listingId;
    let minBid;
    
    beforeEach(async function () {
      // Setup quick auction
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      tokenId = 1;
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), tokenId);
      
      minBid = ethers.parseEther("1.0");
      
      // Get current block timestamp
      const currentBlock = await ethers.provider.getBlock('latest');
      const currentTime = currentBlock.timestamp;
      
      const startTime = currentTime + 5;
      const endTime = currentTime + 100;
      
      await marketplace.connect(seller).registerForAuction(
        tokenId,
        minBid,
        startTime,
        endTime,
        { value: REGISTRATION_FEE }
      );
      listingId = 1;
      
      // Mine blocks to reach auction start
      await ethers.provider.send("evm_increaseTime", [10]);
      await ethers.provider.send("evm_mine");
    });
    
    it("Should reveal bids and determine winner", async function () {
      // Place bids
      const bid1Amount = ethers.parseEther("1.5");
      const bid2Amount = ethers.parseEther("2.0");
      const secret1 = ethers.encodeBytes32String("secret1");
      const secret2 = ethers.encodeBytes32String("secret2");
      
      const sealed1 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid1Amount, secret1])
      );
      const sealed2 = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid2Amount, secret2])
      );
      
      await marketplace.connect(buyer1).placeBid(listingId, sealed1, { value: bid1Amount });
      await marketplace.connect(buyer2).placeBid(listingId, sealed2, { value: bid2Amount });
      
      // Fast forward to after auction end
      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine");
      
      // Reveal bids
      await marketplace.connect(buyer1).revealBid(listingId, bid1Amount, secret1);
      await marketplace.connect(buyer2).revealBid(listingId, bid2Amount, secret2);
      
      // Finalize auction
      await marketplace.connect(owner).finalizeAuction(listingId);
      
      // Check winner
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(buyer2.address);
    });
    
    it("Should reject invalid reveal", async function () {
      const bidAmount = ethers.parseEther("1.5");
      const secret = ethers.encodeBytes32String("secret1");
      const wrongSecret = ethers.encodeBytes32String("wrong");
      
      const sealed = ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bidAmount, secret])
      );
      
      await marketplace.connect(buyer1).placeBid(listingId, sealed, { value: bidAmount });
      
      // Fast forward to after auction end
      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine");
      
      await expect(
        marketplace.connect(buyer1).revealBid(listingId, bidAmount, wrongSecret)
      ).to.be.revertedWith("Invalid reveal");
    });
  });
  
  describe("Listing Cancellation", function () {
    let tokenId;
    let listingId;
    
    beforeEach(async function () {
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      tokenId = 1;
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), tokenId);
      
      const minPrice = ethers.parseEther("1.0");
      await marketplace.connect(seller).registerForDirectSale(tokenId, minPrice, {
        value: REGISTRATION_FEE
      });
      listingId = 1;
    });
    
    it("Should allow seller to cancel listing", async function () {
      await expect(marketplace.connect(seller).cancelListing(listingId))
        .to.emit(marketplace, "SaleCancelled")
        .withArgs(listingId, tokenId);
      
      const listing = await marketplace.getListing(listingId);
      expect(listing.status).to.equal(2); // CANCELLED
      
      expect(await artworkNFT.ownerOf(tokenId)).to.equal(seller.address);
    });
    
    it("Should reject cancellation by non-seller", async function () {
      await expect(
        marketplace.connect(buyer1).cancelListing(listingId)
      ).to.be.revertedWith("Not the seller");
    });
  });
  
  describe("Commission Management", function () {
    it("Should allow owner to withdraw commission", async function () {
      // Setup and execute a sale to generate commission
      await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      
      await artworkNFT.connect(seller).approve(await marketplace.getAddress(), 1);
      
      const minPrice = ethers.parseEther("1.0");
      await marketplace.connect(seller).registerForDirectSale(1, minPrice, {
        value: REGISTRATION_FEE
      });
      
      await marketplace.connect(buyer1).purchaseArtwork(1, { value: minPrice });
      
      const commissionBefore = await marketplace.totalCommission();
      expect(commissionBefore).to.be.gt(0);
      
      await expect(marketplace.connect(owner).withdrawCommission())
        .to.emit(marketplace, "CommissionWithdrawn");
      
      expect(await marketplace.totalCommission()).to.equal(0);
    });
    
    it("Should reject withdrawal by non-owner", async function () {
      await expect(
        marketplace.connect(seller).withdrawCommission()
      ).to.be.revertedWithCustomError(marketplace, "OwnableUnauthorizedAccount");
    });
  });
  
  describe("Configuration Updates", function () {
    it("Should allow owner to update registration fee", async function () {
      const newFee = ethers.parseEther("0.02");
      
      await expect(marketplace.connect(owner).setRegistrationFee(newFee))
        .to.emit(marketplace, "RegistrationFeeUpdated")
        .withArgs(REGISTRATION_FEE, newFee);
      
      expect(await marketplace.registrationFee()).to.equal(newFee);
    });
    
    it("Should allow owner to update commission rate", async function () {
      const newRate = 750; // 7.5%
      
      await expect(marketplace.connect(owner).setCommissionRate(newRate))
        .to.emit(marketplace, "CommissionRateUpdated")
        .withArgs(COMMISSION_RATE, newRate);
      
      expect(await marketplace.commissionRate()).to.equal(newRate);
    });
    
    it("Should reject commission rate above maximum", async function () {
      await expect(
        marketplace.connect(owner).setCommissionRate(2100)
      ).to.be.revertedWith("Commission rate too high");
    });
  });
});