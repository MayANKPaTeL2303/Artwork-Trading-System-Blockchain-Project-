import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
    console.log("\n");
    console.log("╔════════════════════════════════════════════╗");
    console.log("║   ARTWORK TRADING PLATFORM - FULL DEMO     ║");
    console.log("╔════════════════════════════════════════════╗");
    console.log("\n");

    const signers = await ethers.getSigners();
    const seller = signers[0];
    const buyer = signers.length > 1 ? signers[1] : signers[0];
    const bidder = signers.length > 2 ? signers[2] : signers[0];

    console.log("👥 Demo Accounts:");
    console.log("   Seller:", seller.address);
    console.log("   Buyer: ", buyer.address);
    console.log("   Bidder:", bidder.address);
    
    if (signers.length === 1) {
        console.log("\n⚠️  Note: Using same account for all roles (only 1 signer available)");
    }
    console.log("\n");

    // Deploy fresh contracts for demo
    console.log("📦 Deploying contracts for demo...\n");

    const ROYALTY_PERCENTAGE = 200; // 2%
    const REGISTRATION_FEE = ethers.parseEther("0.01");
    const COMMISSION_RATE = 500; // 5%

    const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
    const artworkNFT = await ArtworkNFT.deploy(ROYALTY_PERCENTAGE);
    await artworkNFT.waitForDeployment();
    const nftAddress = await artworkNFT.getAddress();

    const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
    const marketplace = await Marketplace.deploy(nftAddress, REGISTRATION_FEE, COMMISSION_RATE);
    await marketplace.waitForDeployment();
    const marketplaceAddress = await marketplace.getAddress();

    console.log("📋 Contract Addresses:");
    console.log("   NFT:         ", nftAddress);
    console.log("   Marketplace: ", marketplaceAddress);
    console.log("\n");

    // Scenario 1: Direct Sale
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("SCENARIO 1: Direct Sale");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    console.log("Step 1: Seller mints artwork...");
    const mintTx = await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        "Digital Sunset",
        "Artist Name",
        "Beautiful sunset artwork",
        "ipfs://QmTest123"
    );
    const mintReceipt = await mintTx.wait();
    console.log("✅ Minted Token ID: 1");

    console.log("\nStep 2: Seller approves and lists for sale...");
    const approveTx = await artworkNFT.connect(seller).approve(marketplaceAddress, 1);
    await approveTx.wait();
    
    const listTx = await marketplace.connect(seller).registerForDirectSale(
        1,
        ethers.parseEther("1.0"),
        { value: REGISTRATION_FEE }
    );
    await listTx.wait();
    console.log("✅ Listed for 1.0 ETH");

    if (seller.address !== buyer.address) {
        console.log("\nStep 3: Buyer purchases artwork...");
        const purchaseTx = await marketplace.connect(buyer).purchaseArtwork(
            1,
            { value: ethers.parseEther("1.0") }
        );
        await purchaseTx.wait();
        
        const owner = await artworkNFT.ownerOf(1);
        console.log("✅ Purchase complete! Owner:", owner);
        console.log("   Match with buyer:", owner === buyer.address ? "✅" : "❌");
    } else {
        console.log("\n⚠️  Skipping purchase (buyer is same as seller)");
    }

    // Scenario 2: Auction
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("SCENARIO 2: Sealed-Bid Auction");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    console.log("Step 1: Seller mints another artwork...");
    const mint2Tx = await artworkNFT.connect(seller).mintArtwork(
        seller.address,
        "Abstract Dreams",
        "Artist Name",
        "Abstract auction piece",
        "ipfs://QmTest456"
    );
    await mint2Tx.wait();
    console.log("✅ Minted Token ID: 2");

    console.log("\nStep 2: Seller creates auction...");
    const currentBlock = await ethers.provider.getBlock('latest');
    const startTime = currentBlock.timestamp + 10;
    const endTime = startTime + 300; // 5 minutes

    const approve2Tx = await artworkNFT.connect(seller).approve(marketplaceAddress, 2);
    await approve2Tx.wait();
    
    const auctionTx = await marketplace.connect(seller).registerForAuction(
        2,
        ethers.parseEther("0.5"),
        startTime,
        endTime,
        { value: REGISTRATION_FEE }
    );
    await auctionTx.wait();
    console.log("✅ Auction created (Listing ID: 2)");

    console.log("\nStep 3: Fast forward to auction start...");
    await ethers.provider.send("evm_increaseTime", [15]);
    await ethers.provider.send("evm_mine");
    console.log("✅ Auction is now active");

    if (seller.address !== buyer.address) {
        console.log("\nStep 4: Placing sealed bids...");
        const bid1 = ethers.parseEther("0.7");
        const bid2 = ethers.parseEther("1.2");
        const secret1 = ethers.encodeBytes32String("secret1");
        const secret2 = ethers.encodeBytes32String("secret2");

        const sealed1 = ethers.keccak256(
            ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid1, secret1])
        );
        const sealed2 = ethers.keccak256(
            ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "bytes32"], [bid2, secret2])
        );

        const placeBid1Tx = await marketplace.connect(buyer).placeBid(2, sealed1, { value: bid1 });
        await placeBid1Tx.wait();
        console.log("✅ Buyer placed bid: 0.7 ETH");
        
        const placeBid2Tx = await marketplace.connect(bidder).placeBid(2, sealed2, { value: bid2 });
        await placeBid2Tx.wait();
        console.log("✅ Bidder placed bid: 1.2 ETH");

        console.log("\nStep 5: Fast forward to auction end...");
        await ethers.provider.send("evm_increaseTime", [350]);
        await ethers.provider.send("evm_mine");
        console.log("✅ Auction ended");

        console.log("\nStep 6: Revealing bids...");
        const reveal1Tx = await marketplace.connect(buyer).revealBid(2, bid1, secret1);
        await reveal1Tx.wait();
        console.log("✅ Buyer revealed bid");
        
        const reveal2Tx = await marketplace.connect(bidder).revealBid(2, bid2, secret2);
        await reveal2Tx.wait();
        console.log("✅ Bidder revealed bid");

        console.log("\nStep 7: Finalizing auction...");
        const finalizeTx = await marketplace.connect(seller).finalizeAuction(2);
        await finalizeTx.wait();
        
        const winner = await artworkNFT.ownerOf(2);
        console.log("✅ Auction finalized!");
        console.log("   Winner:", winner);
        console.log("   Match with highest bidder:", winner === bidder.address ? "✅" : "❌");
    } else {
        console.log("\n⚠️  Skipping auction bidding (only one account available)");
    }

    // Final Stats
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("FINAL STATISTICS");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    const totalSupply = await artworkNFT.totalSupply();
    const totalCommission = await marketplace.totalCommission();
    
    console.log("📊 Platform Stats:");
    console.log("   Total NFTs Minted:", totalSupply.toString());
    console.log("   Total Commission:", ethers.formatEther(totalCommission), "ETH");
    
    console.log("\n🎨 NFT Ownership:");
    if (seller.address !== buyer.address) {
        console.log("   Token 1:", await artworkNFT.ownerOf(1), "(Buyer from direct sale)");
        console.log("   Token 2:", await artworkNFT.ownerOf(2), "(Winner from auction)");
    } else {
        console.log("   Token 1:", await artworkNFT.ownerOf(1));
        console.log("   Token 2:", await artworkNFT.ownerOf(2));
    }

    console.log("\n");
    console.log("╔════════════════════════════════════════════╗");
    console.log("║         DEMO COMPLETED SUCCESSFULLY!       ║");
    console.log("╔════════════════════════════════════════════╗");
    console.log("\n");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ Demo failed!");
        console.error(error);
        process.exit(1);
    });