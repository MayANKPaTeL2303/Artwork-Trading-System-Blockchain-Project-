import pkg from "hardhat";
const { ethers } = pkg;
import fs from 'fs';
import path from 'path';

async function main() {
  console.log("========================================");
  console.log("🎨 Mint Artwork and Register for Sale");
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
    title: "Sunset Over Mountains",
    artist: "Digital Artist",
    description: "A beautiful digital painting of sunset over mountain ranges",
    imageURI: "ipfs://QmSunsetMountains123456789"
  };

  console.log("📝 Artwork Details:");
  console.log("   Title:", artworkData.title);
  console.log("   Artist:", artworkData.artist);
  console.log("   Description:", artworkData.description);
  console.log("   Image URI:", artworkData.imageURI);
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
  console.log("✅ Artwork minted!");
  console.log("   Transaction hash:", mintReceipt.hash);

  // Get token ID from events
  const mintEvent = mintReceipt.logs.find(
    log => log.fragment && log.fragment.name === 'ArtworkMinted'
  );
  const tokenId = mintEvent.args[0];
  console.log("   Token ID:", tokenId.toString());
  console.log();

  // Step 2: Approve marketplace
  console.log("✓ Approving marketplace to transfer NFT...");
  const approveTx = await artworkNFT.approve(marketplaceAddress, tokenId);
  await approveTx.wait();
  console.log("✅ Marketplace approved!");
  console.log();

  // Step 3: Register for direct sale
  const salePrice = ethers.parseEther("2.5"); // 2.5 ETH
  const registrationFee = ethers.parseEther("0.01");

  console.log("📋 Registering for direct sale...");
  console.log("   Minimum price:", ethers.formatEther(salePrice), "ETH");
  console.log("   Registration fee:", ethers.formatEther(registrationFee), "ETH");

  const registerTx = await marketplace.registerForDirectSale(
    tokenId,
    salePrice,
    { value: registrationFee }
  );
  
  const registerReceipt = await registerTx.wait();
  console.log("✅ Registered for sale!");
  console.log("   Transaction hash:", registerReceipt.hash);

  // Get listing ID from events
  const registerEvent = registerReceipt.logs.find(
    log => log.fragment && log.fragment.name === 'ArtworkRegistered'
  );
  const listingId = registerEvent.args[0];
  console.log("   Listing ID:", listingId.toString());
  console.log();

  // Verify listing
  const listing = await marketplace.getListing(listingId);
  console.log("📊 Listing Details:");
  console.log("   Token ID:", listing.tokenId.toString());
  console.log("   Seller:", listing.seller);
  console.log("   Min Price:", ethers.formatEther(listing.minPrice), "ETH");
  console.log("   Sale Type:", listing.saleType === 0n ? "DIRECT" : "AUCTION");
  console.log("   Status:", listing.status === 0n ? "REGISTERED" : listing.status === 1n ? "SOLD" : "CANCELLED");
  console.log();

  // Save interaction result
  const resultPath = path.join(process.cwd(), 'deployments', 'latest-listing.json');
  fs.writeFileSync(resultPath, JSON.stringify({
    tokenId: tokenId.toString(),
    listingId: listingId.toString(),
    seller: seller.address,
    price: ethers.formatEther(salePrice),
    timestamp: new Date().toISOString()
  }, null, 2));

  console.log("========================================");
  console.log("✅ SUCCESS!");
  console.log("========================================");
  console.log("\n💡 Next steps:");
  console.log("   - Buyers can now purchase this artwork");
  console.log("   - Run: npx hardhat run scripts/interaction/buyer/purchase-artwork.js --network iitbhilaiBlockchain");
  console.log("\n========================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error!");
    console.error(error);
    process.exit(1);
  });