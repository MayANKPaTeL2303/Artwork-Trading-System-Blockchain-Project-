import pkg from "hardhat";
const { ethers } = pkg;
import fs from 'fs';
import path from 'path';

async function main() {
  console.log("========================================");
  console.log("💰 Withdraw Company Commission");
  console.log("========================================\n");

  // Load deployment info
  const deploymentPath = path.join(process.cwd(), 'deployments', 'deployment-info.json');
  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
  
  const marketplaceAddress = deploymentInfo.contracts.ArtworkMarketplace.address;

  // Get signer (company owner)
  const [owner] = await ethers.getSigners();
  console.log("👤 Company owner:", owner.address);
  
  const balanceBefore = await ethers.provider.getBalance(owner.address);
  console.log("💰 Balance before:", ethers.formatEther(balanceBefore), "ETH\n");

  // Connect to marketplace
  const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
  const marketplace = Marketplace.attach(marketplaceAddress);

  // Check commission available
  const totalCommission = await marketplace.totalCommission();
  console.log("📊 Commission Status:");
  console.log("   Total available:", ethers.formatEther(totalCommission), "ETH");
  
  if (totalCommission === 0n) {
    console.log("\n⚠️  No commission to withdraw!");
    console.log("Complete some sales first to accumulate commission.");
    return;
  }
  console.log();

  // Withdraw commission
  console.log("💸 Withdrawing commission...");
  const tx = await marketplace.withdrawCommission();
  const receipt = await tx.wait();
  
  console.log("✅ Withdrawal successful!");
  console.log("   Transaction hash:", receipt.hash);
  console.log("   Amount withdrawn:", ethers.formatEther(totalCommission), "ETH");
  console.log();

  // Check updated balance
  const balanceAfter = await ethers.provider.getBalance(owner.address);
  const gasUsed = receipt.gasUsed * receipt.gasPrice;
  const netGain = balanceAfter - balanceBefore + gasUsed;
  
  console.log("💰 Updated Balance:");
  console.log("   Balance after:", ethers.formatEther(balanceAfter), "ETH");
  console.log("   Gas used:", ethers.formatEther(gasUsed), "ETH");
  console.log("   Net gain:", ethers.formatEther(netGain), "ETH");
  console.log();

  // Verify commission is now zero
  const remainingCommission = await marketplace.totalCommission();
  console.log("✓ Remaining commission:", ethers.formatEther(remainingCommission), "ETH");
  console.log();

  console.log("========================================");
  console.log("✅ WITHDRAWAL COMPLETE!");
  console.log("========================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error!");
    console.error(error);
    process.exit(1);
  });