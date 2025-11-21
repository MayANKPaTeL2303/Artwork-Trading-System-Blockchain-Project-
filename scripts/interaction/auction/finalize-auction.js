import pkg from "hardhat";
const { ethers } = pkg;
import readline from 'readline';
import { getContracts, printSeparator, waitForConfirmation } from '../../utils/helpers.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
    printSeparator();
    console.log("🏁 Finalize Auction");
    printSeparator();

    const { artworkNFT, marketplace } = await getContracts();
    const [owner] = await ethers.getSigners();

    console.log("\n👤 Finalizer address:", owner.address);

    const listingIdInput = await question("Enter Auction Listing ID to finalize: ");
    const listingId = parseInt(listingIdInput);

    console.log("\n📋 Fetching auction details...");

    try {
        const auction = await marketplace.getAuction(listingId);
        const listing = await marketplace.getListing(listingId);
        const currentTime = Math.floor(Date.now() / 1000);

        if (!auction.exists) {
            console.log("❌ Auction does not exist");
            rl.close();
            return;
        }

        if (currentTime < auction.endTime) {
            console.log("❌ Auction has not ended yet");
            console.log("   End Time:", new Date(Number(auction.endTime) * 1000).toLocaleString());
            rl.close();
            return;
        }

        if (auction.finalized) {
            console.log("❌ Auction already finalized");
            rl.close();
            return;
        }

        const metadata = await artworkNFT.getArtworkMetadata(listing.tokenId);

        console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("⚖️  Auction Summary");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`🎨 Artwork:     ${metadata.title}`);
        console.log(`💰 Min Bid:     ${ethers.formatEther(auction.minBid)} ETH`);
        console.log(`🏆 Highest Bid: ${ethers.formatEther(auction.highestBid)} ETH`);
        console.log(`👤 Winner:      ${auction.highestBidder === ethers.ZeroAddress ? "No winner" : auction.highestBidder}`);
        console.log(`📊 Bidders:     ${await marketplace.getBidderCount(listingId)}`);

        const confirm = await question("\nFinalize this auction? (yes/no): ");
        
        if (confirm.toLowerCase() !== 'yes') {
            console.log("❌ Finalization cancelled");
            rl.close();
            return;
        }

        console.log("\n🏁 Finalizing auction...");
        console.log("   This will:");
        console.log("   - Transfer NFT to winner (if any)");
        console.log("   - Distribute payments");
        console.log("   - Refund losing bidders");

        const tx = await marketplace.finalizeAuction(listingId);
        await waitForConfirmation(tx);

        // Check final status
        const finalAuction = await marketplace.getAuction(listingId);
        
        if (finalAuction.highestBidder !== ethers.ZeroAddress) {
            const newOwner = await artworkNFT.ownerOf(listing.tokenId);
            console.log("\n🏆 Winner Details:");
            console.log("   Winner:", finalAuction.highestBidder);
            console.log("   Winning Bid:", ethers.formatEther(finalAuction.highestBid), "ETH");
            console.log("   NFT Owner:", newOwner);
            console.log("   Transfer Success:", newOwner === finalAuction.highestBidder ? "✅" : "❌");
        } else {
            console.log("\n❌ No valid bids - NFT returned to seller");
        }

        printSeparator();
        console.log("✅ AUCTION FINALIZED SUCCESSFULLY!");
        printSeparator();

    } catch (error) {
        console.error("\n❌ Error:", error.message);
    }

    rl.close();
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ Error!");
        console.error(error);
        process.exit(1);
    });