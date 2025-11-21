import pkg from "hardhat";
const { ethers } = pkg;
import { getContracts, printSeparator, waitForConfirmation, loadInteractionResult } from '../../utils/helpers.js';

async function main() {
    printSeparator();
    console.log("🔓 Reveal Sealed Bid");
    printSeparator();

    const { marketplace } = await getContracts();
    const [, , bidder] = await ethers.getSigners();

    console.log("\n👤 Bidder address:", bidder.address);

    // Ask for listing ID
    const readline = await import('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const listingId = await new Promise(resolve => {
        rl.question("Enter Auction Listing ID: ", answer => {
            rl.close();
            resolve(parseInt(answer));
        });
    });

    console.log("\n🔍 Loading your bid details...");

    // Load saved bid details
    const bidDetails = loadInteractionResult(`bid-${listingId}-${bidder.address}.json`);

    if (!bidDetails) {
        console.log("❌ No bid details found for this auction");
        console.log("💡 Make sure you placed a bid using place-bid.js");
        return;
    }

    console.log("\n📋 Bid Details:");
    console.log("   Bid Amount:", bidDetails.bidAmount, "ETH");
    console.log("   Secret:", bidDetails.secret);

    // Check auction status
    const auction = await marketplace.getAuction(listingId);
    const currentTime = Math.floor(Date.now() / 1000);

    if (currentTime < auction.endTime) {
        console.log("\n❌ Auction has not ended yet");
        console.log("   End Time:", new Date(Number(auction.endTime) * 1000).toLocaleString());
        return;
    }

    if (auction.finalized) {
        console.log("\n❌ Auction already finalized");
        return;
    }

    // Reveal bid
    console.log("\n🔓 Revealing bid...");
    
    const tx = await marketplace.connect(bidder).revealBid(
        listingId,
        ethers.parseEther(bidDetails.bidAmount),
        ethers.encodeBytes32String(bidDetails.secret)
    );

    await waitForConfirmation(tx);

    printSeparator();
    console.log("✅ BID REVEALED SUCCESSFULLY!");
    printSeparator();
    console.log("\n💡 Next step:");
    console.log("   Wait for all bidders to reveal, then finalize auction");
    console.log("   npx hardhat run scripts/interaction/auction/finalize-auction.js --network iitbhilaiBlockchain");
    printSeparator();
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ Error!");
        console.error(error);
        process.exit(1);
    });