import pkg from "hardhat";
const { ethers } = pkg;
import fs from 'fs';
import path from 'path';

async function main() {
  console.log("========================================");
  console.log("⚖️  Create Auction");
  console.log("========================================\n");

  // Load deployment info
  const deploymentPath = path.join(process.cwd(), 'deployments', 'deployment-info.json');
  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
  
  const nftAddress = deploymentInfo.contracts.ArtworkNFT.address;
  const marketplaceAddress = deploymentInfo.contracts.ArtworkMarketplace.address;

  // Get signer (seller)
  const [seller] = await ethers.getSigners();
  console.log("👤 Seller address:", seller.address);
  
  const balance = await ethers.provider.getBalance(seller.address);
  console.log("💰 Balance:", ethers.formatEther(balance), "ETH\n");

  // Connect to contracts
  const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
  const artworkNFT = ArtworkNFT.attach(nftAddress);

  const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
  const marketplace = Marketplace.attach(marketplaceAddress);

  // Artwork details
  const artworkData = {
    title: "Abstract Dreams",
    artist: "Modern Artist",
    description: "A unique abstract piece for auction",
    imageURI: "ipfs://QmAbstractDreams123456789"
  };

  console.log("📝 Artwork Details:");
  console.log("   Title:", artworkData.title);
  console.log("   Artist:", artworkData.artist);
  console.log("   Description:", artworkData.description);
  console.log();

  // Step 1: Mint artwork
  console.log("🔨 Minting artwork NFT...");
  const mintTx = await artworkNFT.mintArtwork(
    seller.address,
    artworkData.title,
    artworkData.artist,
    artworkData.description,
    artworkData.imageURI
  );
  
  const mintReceipt = await mintTx.wait();
  const mintEvent = mintReceipt.logs.find(
    log => log.fragment && log.fragment.name === 'ArtworkMinted'
  );
  const tokenId = mintEvent.args[0];
  console.log("✅ Artwork minted! Token ID:", tokenId.toString());
  console.log();

  // Step 2: Approve marketplace
  console.log("✓ Approving marketplace...");
  const approveTx = await artworkNFT.approve(marketplaceAddress, tokenId);
  await approveTx.wait();
  console.log("✅ Marketplace approved!");
  console.log();

  // Step 3: Set auction parameters
  const currentBlock = await ethers.provider.getBlock('latest');
  const currentTime = currentBlock.timestamp;
  
  const minBid = ethers.parseEther("1.0"); // 1 ETH minimum bid
  const startTime = currentTime + 60; // Start in 1 minute
  const duration = 3600; // 1 hour duration
  const endTime = startTime + duration;
  const registrationFee = ethers.parseEther("0.01");

  console.log("⚖️  Auction Parameters:");
  console.log("   Minimum Bid:", ethers.formatEther(minBid), "ETH");
  console.log("   Start Time:", new Date(startTime * 1000).toLocaleString());
  console.log("   End Time:", new Date(endTime * 1000).toLocaleString());
  console.log("   Duration:", duration / 60, "minutes");
  console.log();

  // Step 4: Register for auction
  console.log("📋 Registering for auction...");
  const registerTx = await marketplace.registerForAuction(
    tokenId,
    minBid,
    startTime,
    endTime,
    { value: registrationFee }
  );
  
  const registerReceipt = await registerTx.wait();
  console.log("✅ Auction created!");
  console.log("   Transaction hash:", registerReceipt.hash);

  const registerEvent = registerReceipt.logs.find(
    log => log.fragment && log.fragment.name === 'ArtworkRegistered'
  );
  const listingId = registerEvent.args[0];
  console.log("   Listing ID:", listingId.toString());
  console.log();

  // Verify auction
  const auction = await marketplace.getAuction(listingId);
  console.log("📊 Auction Details:");
  console.log("   Start Time:", new Date(Number(auction.startTime) * 1000).toLocaleString());
  console.log("   End Time:", new Date(Number(auction.endTime) * 1000).toLocaleString());
  console.log("   Min Bid:", ethers.formatEther(auction.minBid), "ETH");
  console.log("   Highest Bid:", ethers.formatEther(auction.highestBid), "ETH");
  console.log("   Finalized:", auction.finalized);
  console.log();

  // Save auction info
  const resultPath = path.join(process.cwd(), 'deployments', 'latest-auction.json');
  fs.writeFileSync(resultPath, JSON.stringify({
    tokenId: tokenId.toString(),
    listingId: listingId.toString(),
    seller: seller.address,
    minBid: ethers.formatEther(minBid),
    startTime: startTime,
    endTime: endTime,
    timestamp: new Date().toISOString()
  }, null, 2));

  console.log("========================================");
  console.log("✅ AUCTION CREATED!");
  console.log("========================================");
  console.log("\n💡 Next steps:");
  console.log("   - Wait for auction to start");
  console.log("   - Bidders can place sealed bids");
  console.log("   - After auction ends, reveal bids and finalize");
  console.log("\n========================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error!");
    console.error(error);
    process.exit(1);
  });