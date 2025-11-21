import pkg from "hardhat";
const { ethers } = pkg;
import fs from 'fs';
import path from 'path';

async function main() {
  console.log("========================================");
  console.log("🚀 Starting Artwork Trading Platform Deployment");
  console.log("========================================\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

  // Check if we have enough balance
  const minBalance = ethers.parseEther("0.1");
  if (balance < minBalance) {
    console.error("❌ Insufficient balance! Need at least 0.1 ETH");
    process.exit(1);
  }

  // Configuration
  const ROYALTY_PERCENTAGE = 200; // 2%
  const REGISTRATION_FEE = ethers.parseEther("0.01"); // 0.01 ETH
  const COMMISSION_RATE = 500; // 5%

  console.log("⚙️  Configuration:");
  console.log("   - Royalty Percentage:", ROYALTY_PERCENTAGE / 100, "%");
  console.log("   - Registration Fee:", ethers.formatEther(REGISTRATION_FEE), "ETH");
  console.log("   - Commission Rate:", COMMISSION_RATE / 100, "%\n");

  // Deploy ArtworkNFT
  console.log("📦 Deploying ArtworkNFT contract...");
  const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
  const artworkNFT = await ArtworkNFT.deploy(ROYALTY_PERCENTAGE);
  await artworkNFT.waitForDeployment();
  
  const nftAddress = await artworkNFT.getAddress();
  console.log("✅ ArtworkNFT deployed to:", nftAddress);

  // Verify NFT deployment
  const nftName = await artworkNFT.name();
  const nftSymbol = await artworkNFT.symbol();
  const nftRoyalty = await artworkNFT.royaltyPercentage();
  console.log("   - Name:", nftName);
  console.log("   - Symbol:", nftSymbol);
  console.log("   - Royalty:", nftRoyalty.toString(), "basis points\n");

  // Deploy ArtworkMarketplace
  console.log("📦 Deploying ArtworkMarketplace contract...");
  const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
  const marketplace = await Marketplace.deploy(
    nftAddress,
    REGISTRATION_FEE,
    COMMISSION_RATE
  );
  await marketplace.waitForDeployment();
  
  const marketplaceAddress = await marketplace.getAddress();
  console.log("✅ ArtworkMarketplace deployed to:", marketplaceAddress);

  // Verify Marketplace deployment
  const marketplaceNFT = await marketplace.artworkNFT();
  const marketplaceRegFee = await marketplace.registrationFee();
  const marketplaceCommission = await marketplace.commissionRate();
  console.log("   - NFT Contract:", marketplaceNFT);
  console.log("   - Registration Fee:", ethers.formatEther(marketplaceRegFee), "ETH");
  console.log("   - Commission Rate:", marketplaceCommission.toString(), "basis points\n");

  // Save deployment information
  const deploymentInfo = {
    network: "iitbhilaiBlockchain",
    chainId: 491002,
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      ArtworkNFT: {
        address: nftAddress,
        name: nftName,
        symbol: nftSymbol,
        royaltyPercentage: ROYALTY_PERCENTAGE
      },
      ArtworkMarketplace: {
        address: marketplaceAddress,
        nftContract: nftAddress,
        registrationFee: ethers.formatEther(REGISTRATION_FEE),
        commissionRate: COMMISSION_RATE
      }
    },
    configuration: {
      royaltyPercentage: ROYALTY_PERCENTAGE,
      registrationFee: ethers.formatEther(REGISTRATION_FEE),
      commissionRate: COMMISSION_RATE
    }
  };

  // Create deployments directory if it doesn't exist
  const deploymentsDir = path.join(process.cwd(), 'deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  // Save deployment info
  const deploymentPath = path.join(deploymentsDir, 'deployment-info.json');
  fs.writeFileSync(
    deploymentPath,
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("💾 Deployment info saved to:", deploymentPath);

  // Save ABIs
  const artifactsDir = path.join(process.cwd(), 'artifacts', 'contracts', 'core');
  
  // Copy ArtworkNFT ABI
  const nftArtifactPath = path.join(artifactsDir, 'ArtworkNFT.sol', 'ArtworkNFT.json');
  const nftArtifact = JSON.parse(fs.readFileSync(nftArtifactPath, 'utf8'));
  fs.writeFileSync(
    path.join(deploymentsDir, 'ArtworkNFT.json'),
    JSON.stringify({ address: nftAddress, abi: nftArtifact.abi }, null, 2)
  );

  // Copy Marketplace ABI
  const marketplaceArtifactPath = path.join(artifactsDir, 'ArtworkMarketplace.sol', 'ArtworkMarketplace.json');
  const marketplaceArtifact = JSON.parse(fs.readFileSync(marketplaceArtifactPath, 'utf8'));
  fs.writeFileSync(
    path.join(deploymentsDir, 'ArtworkMarketplace.json'),
    JSON.stringify({ address: marketplaceAddress, abi: marketplaceArtifact.abi }, null, 2)
  );

  console.log("💾 ABIs saved to deployments directory\n");

  // Final summary
  console.log("========================================");
  console.log("✅ DEPLOYMENT SUCCESSFUL!");
  console.log("========================================");
  console.log("\n📋 Contract Addresses:");
  console.log("   ArtworkNFT:        ", nftAddress);
  console.log("   ArtworkMarketplace:", marketplaceAddress);
  console.log("\n🔗 Network: IIT Bhilai Blockchain (Chain ID: 491002)");
  console.log("👤 Deployer:", deployer.address);
  console.log("\n💡 Next Steps:");
  console.log("   1. Verify contracts on block explorer (if available)");
  console.log("   2. Test with interaction scripts in scripts/interaction/");
  console.log("   3. Update frontend configuration with contract addresses");
  console.log("   4. Share deployment-info.json with frontend team");
  console.log("\n========================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed!");
    console.error(error);
    process.exit(1);
  });