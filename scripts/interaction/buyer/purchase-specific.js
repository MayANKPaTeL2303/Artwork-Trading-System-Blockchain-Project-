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
    console.log("🛒 Purchase Specific Artwork");
    printSeparator();

    const { artworkNFT, marketplace } = await getContracts();
    
    // Get all available signers
    const signers = await ethers.getSigners();
    
    // Use first signer (in production, this would be the connected wallet)
    const buyer = signers[0];

    console.log("\n👤 Buyer address:", buyer.address);
    const balance = await ethers.provider.getBalance(buyer.address);
    console.log("💰 Balance:", ethers.formatEther(balance), "ETH\n");

    // Ask for listing ID
    const listingIdInput = await question("Enter Listing ID to purchase: ");
    const listingId = parseInt(listingIdInput);

    console.log("\n📋 Fetching listing details...");

    try {
        const listing = await marketplace.getListing(listingId);
        
        if (!listing.exists) {
            console.log("❌ Listing does not exist");
            rl.close();
            return;
        }

        if (listing.status !== 0n) {
            console.log("❌ Artwork is not available (already sold or cancelled)");
            rl.close();
            return;
        }

        if (listing.saleType !== 0n) {
            console.log("❌ This is an auction, not a direct sale");
            console.log("💡 Use auction bidding script instead");
            rl.close();
            return;
        }

        // Check if buyer is the seller
        if (listing.seller.toLowerCase() === buyer.address.toLowerCase()) {
            console.log("❌ You cannot purchase your own artwork!");
            console.log("💡 Use a different account to test purchases");
            rl.close();
            return;
        }

        // Get artwork details
        const metadata = await artworkNFT.getArtworkMetadata(listing.tokenId);
        const price = ethers.formatEther(listing.minPrice);

        console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("📋 Artwork Details");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`🎨 Title:       ${metadata.title}`);
        console.log(`✍️  Artist:      ${metadata.artist}`);
        console.log(`📝 Description: ${metadata.description}`);
        console.log(`💰 Price:       ${price} ETH`);
        console.log(`👤 Seller:      ${listing.seller}`);
        console.log(`🎫 Token ID:    ${listing.tokenId.toString()}\n`);

        // Confirm purchase
        const confirm = await question(`Confirm purchase for ${price} ETH? (yes/no): `);
        
        if (confirm.toLowerCase() !== 'yes') {
            console.log("❌ Purchase cancelled");
            rl.close();
            return;
        }

        // Check buyer has enough balance
        const requiredBalance = listing.minPrice;
        if (balance < requiredBalance) {
            console.log("❌ Insufficient balance!");
            console.log(`   Required: ${ethers.formatEther(requiredBalance)} ETH`);
            console.log(`   Available: ${ethers.formatEther(balance)} ETH`);
            rl.close();
            return;
        }

        // Purchase artwork
        console.log("\n💳 Purchasing artwork...");
        const tx = await marketplace.connect(buyer).purchaseArtwork(listingId, {
            value: listing.minPrice
        });

        await waitForConfirmation(tx);

        // Verify ownership transfer
        const newOwner = await artworkNFT.ownerOf(listing.tokenId);
        console.log("\n🔑 Ownership Transfer:");
        console.log("   Previous owner:", listing.seller);
        console.log("   New owner:", newOwner);
        console.log("   Buyer address:", buyer.address);
        console.log("   Match:", newOwner.toLowerCase() === buyer.address.toLowerCase() ? "✅" : "❌");

        // Check updated balances
        const buyerBalanceAfter = await ethers.provider.getBalance(buyer.address);
        console.log("\n💰 Updated Balance:");
        console.log("   Buyer:", ethers.formatEther(buyerBalanceAfter), "ETH");

        printSeparator();
        console.log("✅ PURCHASE SUCCESSFUL!");
        console.log("🎉 You now own this artwork!");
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