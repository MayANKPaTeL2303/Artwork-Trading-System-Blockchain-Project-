import pkg from "hardhat";
const { ethers } = pkg;
import { getContracts, printSeparator, printSection } from '../../utils/helpers.js';

async function main() {
    printSeparator();
    console.log("🖼️  Browse Available Artworks");
    printSeparator();

    const { artworkNFT, marketplace } = await getContracts();
    const [buyer] = await ethers.getSigners();

    console.log("\n👤 Buyer address:", buyer.address);
    const balance = await ethers.provider.getBalance(buyer.address);
    console.log("💰 Balance:", ethers.formatEther(balance), "ETH\n");

    printSection("Available Artworks");

    const artworks = [];
    let listingId = 1;
    
    // Scan for available listings
    while (true) {
        try {
            const listing = await marketplace.getListing(listingId);
            
            if (!listing.exists) {
                break;
            }
            
            if (listing.status === 0n) { // REGISTERED
                const metadata = await artworkNFT.getArtworkMetadata(listing.tokenId);
                
                artworks.push({
                    listingId,
                    tokenId: listing.tokenId.toString(),
                    seller: listing.seller,
                    minPrice: ethers.formatEther(listing.minPrice),
                    saleType: listing.saleType === 0n ? "DIRECT SALE" : "AUCTION",
                    title: metadata.title,
                    artist: metadata.artist,
                    description: metadata.description
                });
            }
            
            listingId++;
        } catch (error) {
            // No more listings
            break;
        }
    }

    if (artworks.length === 0) {
        console.log("❌ No artworks available for sale");
        console.log("\n💡 Tip: Create artworks using mint-and-register.js");
        return;
    }

    console.log(`Found ${artworks.length} artwork(s) for sale:\n`);

    artworks.forEach((art, index) => {
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`📋 Listing #${art.listingId} (${art.saleType})`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`🎨 Title:       ${art.title}`);
        console.log(`✍️  Artist:      ${art.artist}`);
        console.log(`📝 Description: ${art.description}`);
        console.log(`💰 Price:       ${art.minPrice} ETH`);
        console.log(`👤 Seller:      ${art.seller}`);
        console.log(`🎫 Token ID:    ${art.tokenId}\n`);
    });

    printSeparator();
    console.log("💡 To purchase an artwork, run:");
    console.log("   npx hardhat run scripts/interaction/buyer/purchase-artwork.js --network iitbhilaiBlockchain");
    printSeparator();
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ Error!");
        console.error(error);
        process.exit(1);
    });