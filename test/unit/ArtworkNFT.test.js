import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("ArtworkNFT", function () {
  let artworkNFT;
  let owner;
  let seller;
  let buyer;
  
  // Test data
  const ROYALTY_PERCENTAGE = 250; // 2.5%
  const ARTWORK_DATA = {
    title: "Starry Night",
    artist: "Vincent van Gogh",
    description: "A beautiful night sky painting",
    imageURI: "ipfs://QmTest123456789"
  };
  
  beforeEach(async function () {
    // Get signers
    [owner, seller, buyer] = await ethers.getSigners();
    
    // Deploy ArtworkNFT contract
    const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
    artworkNFT = await ArtworkNFT.deploy(ROYALTY_PERCENTAGE);
    await artworkNFT.waitForDeployment();
  });
  
  describe("Deployment", function () {
    it("Should set the correct royalty percentage", async function () {
      expect(await artworkNFT.royaltyPercentage()).to.equal(ROYALTY_PERCENTAGE);
    });
    
    it("Should set the correct owner", async function () {
      expect(await artworkNFT.owner()).to.equal(owner.address);
    });
    
    it("Should have correct name and symbol", async function () {
      expect(await artworkNFT.name()).to.equal("ArtworkNFT");
      expect(await artworkNFT.symbol()).to.equal("ANFT");
    });
    
    it("Should reject royalty percentage above maximum", async function () {
      const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
      await expect(
        ArtworkNFT.deploy(1100) // 11% - above 10% max
      ).to.be.revertedWith("Royalty percentage too high");
    });
  });
  
  describe("Minting", function () {
    it("Should mint artwork with correct metadata", async function () {
      const tx = await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      
      await expect(tx)
        .to.emit(artworkNFT, "ArtworkMinted")
        .withArgs(1, seller.address, seller.address, ARTWORK_DATA.title, ARTWORK_DATA.artist);
      
      // Verify token was minted to seller
      expect(await artworkNFT.ownerOf(1)).to.equal(seller.address);
      
      // Verify total supply
      expect(await artworkNFT.totalSupply()).to.equal(1);
    });
    
    it("Should store and retrieve artwork metadata correctly", async function () {
      await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      
      const metadata = await artworkNFT.getArtworkMetadata(1);
      
      expect(metadata.title).to.equal(ARTWORK_DATA.title);
      expect(metadata.artist).to.equal(ARTWORK_DATA.artist);
      expect(metadata.description).to.equal(ARTWORK_DATA.description);
      expect(metadata.imageURI).to.equal(ARTWORK_DATA.imageURI);
      expect(metadata.originalCreator).to.equal(seller.address);
      expect(metadata.exists).to.be.true;
    });
    
    it("Should track original creator correctly", async function () {
      await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      
      expect(await artworkNFT.getOriginalCreator(1)).to.equal(seller.address);
    });
    
    it("Should increment token IDs correctly", async function () {
      await artworkNFT.mintArtwork(
        seller.address,
        "Artwork 1",
        "Artist 1",
        "Description 1",
        "ipfs://test1"
      );
      
      await artworkNFT.mintArtwork(
        seller.address,
        "Artwork 2",
        "Artist 2",
        "Description 2",
        "ipfs://test2"
      );
      
      expect(await artworkNFT.totalSupply()).to.equal(2);
      expect(await artworkNFT.ownerOf(1)).to.equal(seller.address);
      expect(await artworkNFT.ownerOf(2)).to.equal(seller.address);
    });
    
    it("Should reject minting to zero address", async function () {
      await expect(
        artworkNFT.mintArtwork(
          ethers.ZeroAddress,
          ARTWORK_DATA.title,
          ARTWORK_DATA.artist,
          ARTWORK_DATA.description,
          ARTWORK_DATA.imageURI
        )
      ).to.be.revertedWith("Cannot mint to zero address");
    });
    
    it("Should reject empty title", async function () {
      await expect(
        artworkNFT.mintArtwork(
          seller.address,
          "",
          ARTWORK_DATA.artist,
          ARTWORK_DATA.description,
          ARTWORK_DATA.imageURI
        )
      ).to.be.revertedWith("Title cannot be empty");
    });
    
    it("Should reject empty artist", async function () {
      await expect(
        artworkNFT.mintArtwork(
          seller.address,
          ARTWORK_DATA.title,
          "",
          ARTWORK_DATA.description,
          ARTWORK_DATA.imageURI
        )
      ).to.be.revertedWith("Artist cannot be empty");
    });
    
    it("Should reject empty image URI", async function () {
      await expect(
        artworkNFT.mintArtwork(
          seller.address,
          ARTWORK_DATA.title,
          ARTWORK_DATA.artist,
          ARTWORK_DATA.description,
          ""
        )
      ).to.be.revertedWith("Image URI cannot be empty");
    });
  });
  
  describe("Royalty Calculations", function () {
    beforeEach(async function () {
      await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
    });
    
    it("Should calculate royalty correctly", async function () {
      const salePrice = ethers.parseEther("1.0"); // 1 ETH
      const expectedRoyalty = (salePrice * BigInt(ROYALTY_PERCENTAGE)) / BigInt(10000);
      
      const calculatedRoyalty = await artworkNFT.calculateRoyalty(1, salePrice);
      expect(calculatedRoyalty).to.equal(expectedRoyalty);
    });
    
    it("Should calculate zero royalty for zero price", async function () {
      const royalty = await artworkNFT.calculateRoyalty(1, 0);
      expect(royalty).to.equal(0);
    });
    
    it("Should update royalty percentage", async function () {
      const newPercentage = 500; // 5%
      
      await expect(artworkNFT.setRoyaltyPercentage(newPercentage))
        .to.emit(artworkNFT, "RoyaltyPercentageUpdated")
        .withArgs(ROYALTY_PERCENTAGE, newPercentage);
      
      expect(await artworkNFT.royaltyPercentage()).to.equal(newPercentage);
    });
    
    it("Should reject royalty percentage above maximum", async function () {
      await expect(
        artworkNFT.setRoyaltyPercentage(1100)
      ).to.be.revertedWith("Royalty percentage too high");
    });
    
    it("Should only allow owner to update royalty percentage", async function () {
      await expect(
        artworkNFT.connect(seller).setRoyaltyPercentage(500)
      ).to.be.revertedWithCustomError(artworkNFT, "OwnableUnauthorizedAccount");
    });
  });
  
  describe("Metadata Updates", function () {
    beforeEach(async function () {
      await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
    });
    
    it("Should allow token owner to update metadata", async function () {
      const newTitle = "Updated Starry Night";
      const newDescription = "An updated description";
      
      await expect(
        artworkNFT.connect(seller).updateArtworkMetadata(1, newTitle, newDescription)
      )
        .to.emit(artworkNFT, "ArtworkMetadataUpdated")
        .withArgs(1, newTitle, newDescription);
      
      const metadata = await artworkNFT.getArtworkMetadata(1);
      expect(metadata.title).to.equal(newTitle);
      expect(metadata.description).to.equal(newDescription);
    });
    
    it("Should reject non-owner updating metadata", async function () {
      await expect(
        artworkNFT.connect(buyer).updateArtworkMetadata(
          1,
          "Hacked Title",
          "Hacked Description"
        )
      ).to.be.revertedWith("Not the token owner");
    });
    
    it("Should reject empty title in update", async function () {
      await expect(
        artworkNFT.connect(seller).updateArtworkMetadata(1, "", "New Description")
      ).to.be.revertedWith("Title cannot be empty");
    });
  });
  
  describe("Token Queries", function () {
    it("Should check if token exists", async function () {
      expect(await artworkNFT.exists(1)).to.be.false;
      
      await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
      
      expect(await artworkNFT.exists(1)).to.be.true;
      expect(await artworkNFT.exists(2)).to.be.false;
    });
    
    it("Should revert when querying non-existent token metadata", async function () {
      await expect(
        artworkNFT.getArtworkMetadata(999)
      ).to.be.revertedWith("Artwork does not exist");
    });
    
    it("Should revert when querying non-existent token creator", async function () {
      await expect(
        artworkNFT.getOriginalCreator(999)
      ).to.be.revertedWith("Artwork does not exist");
    });
  });
  
  describe("Token Transfers", function () {
    beforeEach(async function () {
      await artworkNFT.mintArtwork(
        seller.address,
        ARTWORK_DATA.title,
        ARTWORK_DATA.artist,
        ARTWORK_DATA.description,
        ARTWORK_DATA.imageURI
      );
    });
    
    it("Should transfer token ownership", async function () {
      await artworkNFT.connect(seller).transferFrom(seller.address, buyer.address, 1);
      
      expect(await artworkNFT.ownerOf(1)).to.equal(buyer.address);
    });
    
    it("Should preserve original creator after transfer", async function () {
      await artworkNFT.connect(seller).transferFrom(seller.address, buyer.address, 1);
      
      expect(await artworkNFT.getOriginalCreator(1)).to.equal(seller.address);
      expect(await artworkNFT.ownerOf(1)).to.equal(buyer.address);
    });
  });
});