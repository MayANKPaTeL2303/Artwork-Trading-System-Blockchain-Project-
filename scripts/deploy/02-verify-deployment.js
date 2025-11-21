import pkg from "hardhat";
const { ethers } = pkg;
import fs from 'fs';
import path from 'path';

async function main() {
  console.log("========================================");
  console.log("🔍 Verifying Deployment");
  console.log("========================================\n");

  // Load deployment info
  const deploymentPath = path.join(process.cwd(), 'deployments', 'deployment-info.json');
  
  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ Deployment info not found!");
    console.error("Please run deployment script first: npx hardhat run scripts/deploy/01-deploy-contracts.js --network iitbhilaiBlockchain");
    process.exit(1);
  }

  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
  console.log("📂 Loaded deployment info from:", deploymentPath);
  console.log("📅 Deployment timestamp:", deploymentInfo.timestamp);
  console.log("👤 Deployer:", deploymentInfo.deployer);
  console.log();

  // Get contract addresses
  const nftAddress = deploymentInfo.contracts.ArtworkNFT.address;
  const marketplaceAddress = deploymentInfo.contracts.ArtworkMarketplace.address;

  console.log("📋 Contract Addresses:");
  console.log("   ArtworkNFT:        ", nftAddress);
  console.log("   ArtworkMarketplace:", marketplaceAddress);
  console.log();

  // Connect to contracts
  const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
  const artworkNFT = ArtworkNFT.attach(nftAddress);

  const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
  const marketplace = Marketplace.attach(marketplaceAddress);

  console.log("🔗 Connected to contracts\n");

  // Verification checks
  let allChecksPass = true;

  console.log("✓ Running verification checks...\n");

  // Check 1: ArtworkNFT basic info
  try {
    const name = await artworkNFT.name();
    const symbol = await artworkNFT.symbol();
    const royalty = await artworkNFT.royaltyPercentage();
    const owner = await artworkNFT.owner();
    
    console.log("✅ ArtworkNFT Contract:");
    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   Royalty:", royalty.toString(), "basis points");
    console.log("   Owner:", owner);
    console.log("   Total Supply:", (await artworkNFT.totalSupply()).toString());
  } catch (error) {
    console.error("❌ ArtworkNFT verification failed:", error.message);
    allChecksPass = false;
  }
  console.log();

  // Check 2: Marketplace configuration
  try {
    const nftContract = await marketplace.artworkNFT();
    const regFee = await marketplace.registrationFee();
    const commission = await marketplace.commissionRate();
    const owner = await marketplace.owner();
    const totalCommission = await marketplace.totalCommission();
    
    console.log("✅ ArtworkMarketplace Contract:");
    console.log("   NFT Contract:", nftContract);
    console.log("   Registration Fee:", ethers.formatEther(regFee), "ETH");
    console.log("   Commission Rate:", commission.toString(), "basis points");
    console.log("   Owner:", owner);
    console.log("   Total Commission:", ethers.formatEther(totalCommission), "ETH");
  } catch (error) {
    console.error("❌ Marketplace verification failed:", error.message);
    allChecksPass = false;
  }
  console.log();

  // Check 3: Contract linking
  try {
    const marketplaceNFT = await marketplace.artworkNFT();
    if (marketplaceNFT.toLowerCase() === nftAddress.toLowerCase()) {
      console.log("✅ Contracts correctly linked");
    } else {
      console.error("❌ Contract linking mismatch!");
      allChecksPass = false;
    }
  } catch (error) {
    console.error("❌ Contract linking verification failed:", error.message);
    allChecksPass = false;
  }
  console.log();

  // Check 4: Network info
  try {
    const network = await ethers.provider.getNetwork();
    console.log("✅ Network Information:");
    console.log("   Chain ID:", network.chainId.toString());
    console.log("   Network Name:", deploymentInfo.network);
    
    const blockNumber = await ethers.provider.getBlockNumber();
    console.log("   Current Block:", blockNumber);
  } catch (error) {
    console.error("❌ Network verification failed:", error.message);
    allChecksPass = false;
  }
  console.log();

  // Final summary
  console.log("========================================");
  if (allChecksPass) {
    console.log("✅ ALL VERIFICATION CHECKS PASSED!");
    console.log("========================================");
    console.log("\n🎉 Deployment is healthy and ready to use!");
    console.log("\n💡 You can now:");
    console.log("   - Mint artworks using the NFT contract");
    console.log("   - List artworks on the marketplace");
    console.log("   - Test auction functionality");
    console.log("   - Use interaction scripts in scripts/interaction/");
  } else {
    console.log("❌ SOME VERIFICATION CHECKS FAILED!");
    console.log("========================================");
    console.log("\n⚠️  Please review the errors above and redeploy if necessary");
  }
  console.log("\n========================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Verification script failed!");
    console.error(error);
    process.exit(1);
  });