// Test script to verify Hardhat setup
async function main() {
  console.log("✓ Hardhat is working!");
  console.log("✓ Node version:", process.version);
  
  const [deployer] = await ethers.getSigners();
  console.log("✓ Can access signers");
  console.log("  Deployer address:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("  Balance:", ethers.formatEther(balance), "ETH");
  
  console.log("\n✓ Environment setup complete!");
  console.log("  Ready to proceed to Stage 1: Contract Development");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });