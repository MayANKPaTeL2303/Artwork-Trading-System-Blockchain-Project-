import pkg from "hardhat";
const { ethers } = pkg;
import readline from 'readline';
import { getContracts, printSeparator, waitForConfirmation, saveInteractionResult } from '../../utils/helpers.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
    printSeparator();
    console.log("🎯 Place Sealed Bid on Auction");
    printSeparator();

    const { artworkNFT, marketplace } = await getContracts();
    const [, , bidder] = await ethers.getSigners(); // Use third account as bidder

    console.log("\n👤 Bidder address:", bidder.address);
    const balance = await ethers.provider.getBalance(bidder.address);
    console.log("💰 Balance:", ethers.formatEther(balance), "ETH\n");

    // Ask for listing ID
    const listingIdInput = await question("Enter Auction Listing ID: ");
    const listingId = parseInt(listingIdInput);

    console.log("\n📋 Fetching auction details...");

    try {
        const listing = await marketplace.getListing(listingId);
        
        if (!listing.exists || listing.status !== 0n) {
            console.log("❌ Auction not available");
            rl.close();
            return;
        }

        if (listing.saleType !== 1n) {
            console.log("❌ This is not an auction");
            rl.close();
            return;
        }

        const auction = await marketplace.getAuction(listingId);
        const metadata = await artworkNFT.getArtworkMetadata(listing.tokenId);
        const currentTime = Math.floor(Date.now() / 1000);

        console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("⚖️  Auction Details");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`🎨 Title:       ${metadata.title}`);
        console.log(`✍️  Artist:      ${metadata.artist}`);
        console.log(`💰 Min Bid:     ${ethers.formatEther(auction.minBid)} ETH`);
        console.log(`⏰ Start:       ${new Date(Number(auction.startTime) * 1000).toLocaleString()}`);
        console.log(`⏰ End:         ${new Date(Number(auction.endTime) * 1000).toLocaleString()}`);
        console.log(`📊 Status:      ${currentTime < auction.startTime ? "Not Started" : currentTime < auction.endTime ? "Active" : "Ended"}\n`);

        // Check if auction is active
        if (currentTime < auction.startTime) {
            console.log("❌ Auction has not started yet");
            rl.close();
            return;
        }

        if (currentTime >= auction.endTime) {
            console.log("❌ Auction has ended");
            rl.close();
            return;
        }

        // Get bid details
        const bidAmountInput = await question(`Enter your bid amount (minimum ${ethers.formatEther(auction.minBid)} ETH): `);
        const bidAmount = ethers.parseEther(bidAmountInput);

        if (bidAmount < auction.minBid) {
            console.log("❌ Bid amount is below minimum bid");
            rl.close();
            return;
        }

        const secret = await question("Enter a secret phrase (remember this for reveal): ");

        // Create sealed bid
        const sealedBid = ethers.keccak256(
            ethers.AbiCoder.defaultAbiCoder().encode(
                ["uint256", "bytes32"],
                [bidAmount, ethers.encodeBytes32String(secret)]
            )
        );

        console.log("\n🔒 Sealed Bid Created");
        console.log("   Bid Amount:", ethers.formatEther(bidAmount), "ETH");
        console.log("   Secret:", secret);
        console.log("   ⚠️  IMPORTANT: Remember your secret for reveal phase!");

        const confirm = await question("\nPlace this bid? (yes/no): ");
        
        if (confirm.toLowerCase() !== 'yes') {
            console.log("❌ Bid cancelled");
            rl.close();
            return;
        }

        // Place bid
        console.log("\n🎯 Placing sealed bid...");
        const tx = await marketplace.connect(bidder).placeBid(listingId, sealedBid, {
            value: bidAmount
        });

        await waitForConfirmation(tx);

        // Save bid details for reveal
        saveInteractionResult(`bid-${listingId}-${bidder.address}.json`, {
            listingId,
            bidder: bidder.address,
            bidAmount: ethers.formatEther(bidAmount),
            secret,
            timestamp: new Date().toISOString()
        });

        printSeparator();
        console.log("✅ BID PLACED SUCCESSFULLY!");
        printSeparator();
        console.log("\n💡 Next steps:");
        console.log("   1. Wait for auction to end");
        console.log("   2. Reveal your bid using reveal-bid.js");
        console.log("   3. Wait for auction finalization");
        console.log("\n⚠️  Your secret is saved locally for reveal");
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